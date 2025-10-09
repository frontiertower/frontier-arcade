"""Tests for ProcessManager."""

import asyncio
from datetime import datetime
from unittest.mock import Mock, patch

import pytest

from app.models import Game, GameType, GameMetadata
from app.process_manager import ProcessInfo, ProcessManager, ResourceLimits


@pytest.fixture
def process_manager():
    """Create a ProcessManager instance for testing."""
    return ProcessManager()


@pytest.fixture
def sample_game():
    """Create a sample game for testing."""
    return Game(
        id="test-game",
        title="Test Game",
        description="A test game",
        type=GameType.python,
        path="/fake/path",
        metadata=GameMetadata(),
    )


@pytest.mark.asyncio
class TestProcessManager:
    """Test ProcessManager functionality."""

    async def test_register_process(self, process_manager, sample_game):
        """Test registering a process."""
        info = process_manager.register_process(sample_game, 12345)

        assert info.game_id == "test-game"
        assert info.game_title == "Test Game"
        assert info.pid == 12345
        assert info.status == "running"
        assert info.crash_count == 0
        assert info.start_time is not None

    async def test_register_web_game_no_pid(self, process_manager, sample_game):
        """Test registering a web game with no PID."""
        sample_game.type = GameType.web
        info = process_manager.register_process(sample_game, None)

        assert info.game_id == "test-game"
        assert info.pid is None
        assert info.status == "running"

    async def test_unregister_process(self, process_manager, sample_game):
        """Test unregistering a process."""
        process_manager.register_process(sample_game, 12345)
        assert process_manager.get_process_info("test-game") is not None

        process_manager.unregister_process("test-game")
        assert process_manager.get_process_info("test-game") is None

    async def test_get_process_info(self, process_manager, sample_game):
        """Test retrieving process info."""
        process_manager.register_process(sample_game, 12345)
        info = process_manager.get_process_info("test-game")

        assert info is not None
        assert info.game_id == "test-game"
        assert info.pid == 12345

    async def test_get_process_info_not_found(self, process_manager):
        """Test retrieving non-existent process info."""
        info = process_manager.get_process_info("nonexistent")
        assert info is None

    async def test_get_all_processes(self, process_manager, sample_game):
        """Test retrieving all processes."""
        game1 = sample_game
        game2 = Game(
            id="test-game-2",
            title="Test Game 2",
            description="Another test game",
            type=GameType.python,
            path="/fake/path2",
            metadata=GameMetadata(),
        )

        process_manager.register_process(game1, 12345)
        process_manager.register_process(game2, 67890)

        all_processes = process_manager.get_all_processes()
        assert len(all_processes) == 2
        assert {p.game_id for p in all_processes} == {"test-game", "test-game-2"}

    async def test_get_system_metrics(self, process_manager):
        """Test getting system metrics."""
        metrics = process_manager.get_system_metrics()

        # Should have basic metrics even if psutil not available
        assert isinstance(metrics, dict)

        # If psutil is available, check for expected keys
        if metrics:
            assert "timestamp" in metrics

    async def test_start_stop_monitoring(self, process_manager):
        """Test starting and stopping monitoring."""
        await process_manager.start_monitoring()
        assert process_manager._monitoring_task is not None
        assert not process_manager._monitoring_task.done()

        await process_manager.stop_monitoring()
        assert process_manager._shutdown is True

    async def test_monitoring_task_runs(self, process_manager, sample_game):
        """Test that monitoring task actually runs."""
        process_manager._health_check_interval = 0.1  # Speed up for testing
        process_manager.register_process(sample_game, None)  # Web game with no process

        await process_manager.start_monitoring()
        await asyncio.sleep(0.3)  # Let it run a few cycles
        await process_manager.stop_monitoring()

        # Should have completed at least one health check cycle
        assert process_manager._shutdown is True

    @patch("app.process_manager.psutil")
    async def test_health_check_process_running(self, mock_psutil, process_manager, sample_game):
        """Test health check for a running process."""
        # Mock psutil.Process
        mock_process = Mock()
        mock_process.is_running.return_value = True
        mock_process.cpu_percent.return_value = 25.5
        mock_process.memory_info.return_value = Mock(rss=100 * 1024 * 1024)  # 100 MB

        process_manager.register_process(sample_game, 12345, mock_process)
        await process_manager._health_check_process("test-game")

        info = process_manager.get_process_info("test-game")
        assert info.cpu_percent == 25.5
        assert info.memory_mb == 100.0

    @patch("app.process_manager.psutil")
    async def test_resource_limit_memory_violation(self, mock_psutil, process_manager, sample_game):
        """Test memory limit violation."""
        # Set low memory limit
        process_manager.limits.max_memory_mb = 50

        # Mock process using 200MB (way over limit)
        mock_process = Mock()
        mock_process.is_running.return_value = True
        mock_process.cpu_percent.return_value = 10.0
        mock_process.memory_info.return_value = Mock(rss=200 * 1024 * 1024)
        mock_process.wait.return_value = None

        process_manager.register_process(sample_game, 12345, mock_process)
        await process_manager._health_check_process("test-game")

        # Process should be terminated due to memory violation
        mock_process.terminate.assert_called_once()

    @patch("app.process_manager.psutil")
    async def test_runtime_limit_exceeded(self, mock_psutil, process_manager, sample_game):
        """Test runtime limit exceeded."""
        # Set very short runtime limit
        process_manager.limits.max_runtime_seconds = 1

        mock_process = Mock()
        mock_process.is_running.return_value = True
        mock_process.cpu_percent.return_value = 10.0
        mock_process.memory_info.return_value = Mock(rss=50 * 1024 * 1024)
        mock_process.wait.return_value = None

        # Register with old start time
        info = process_manager.register_process(sample_game, 12345, mock_process)
        info.start_time = datetime.fromtimestamp(datetime.now().timestamp() - 10)  # 10 seconds ago

        await process_manager._health_check_process("test-game")

        # Process should be terminated due to runtime limit
        mock_process.terminate.assert_called_once()

    @patch("app.process_manager.psutil")
    async def test_process_crash_detection(self, mock_psutil, process_manager, sample_game):
        """Test crash detection."""
        mock_process = Mock()
        mock_process.is_running.return_value = False
        mock_process.wait.return_value = 1  # Non-zero exit code = crash

        process_manager.register_process(sample_game, 12345, mock_process)
        await process_manager._health_check_process("test-game")

        # Process should be unregistered after crash
        info = process_manager.get_process_info("test-game")
        assert info is None

    @patch("app.process_manager.psutil")
    async def test_normal_exit_detection(self, mock_psutil, process_manager, sample_game):
        """Test normal exit detection."""
        mock_process = Mock()
        mock_process.is_running.return_value = False
        mock_process.wait.return_value = 0  # Zero exit code = normal exit

        process_manager.register_process(sample_game, 12345, mock_process)
        await process_manager._health_check_process("test-game")

        # Process should be unregistered after normal exit
        info = process_manager.get_process_info("test-game")
        assert info is None

    async def test_cleanup(self, process_manager, sample_game):
        """Test cleanup method."""
        process_manager.register_process(sample_game, 12345)
        await process_manager.start_monitoring()

        await process_manager.cleanup()

        # All processes should be cleaned up
        assert len(process_manager.get_all_processes()) == 0
        assert process_manager._shutdown is True

    async def test_multiple_processes(self, process_manager):
        """Test managing multiple processes simultaneously."""
        games = [
            Game(
                id=f"game-{i}",
                title=f"Game {i}",
                description=f"Test game {i}",
                type=GameType.python,
                path=f"/fake/path{i}",
                metadata=GameMetadata(),
            )
            for i in range(5)
        ]

        for i, game in enumerate(games):
            process_manager.register_process(game, 10000 + i)

        all_processes = process_manager.get_all_processes()
        assert len(all_processes) == 5
        assert {p.pid for p in all_processes} == {10000, 10001, 10002, 10003, 10004}


class TestResourceLimits:
    """Test ResourceLimits dataclass."""

    def test_default_limits(self):
        """Test default resource limits."""
        limits = ResourceLimits()
        assert limits.max_memory_mb == 256
        assert limits.max_cpu_percent == 70.0
        assert limits.max_runtime_seconds == 3600
        assert limits.max_crashes == 3

    def test_custom_limits(self):
        """Test custom resource limits."""
        limits = ResourceLimits(
            max_memory_mb=512,
            max_cpu_percent=85.0,
            max_runtime_seconds=7200,
            max_crashes=5,
        )
        assert limits.max_memory_mb == 512
        assert limits.max_cpu_percent == 85.0
        assert limits.max_runtime_seconds == 7200
        assert limits.max_crashes == 5


class TestProcessInfo:
    """Test ProcessInfo dataclass."""

    def test_process_info_creation(self):
        """Test creating ProcessInfo."""
        info = ProcessInfo(
            game_id="test-game",
            game_title="Test Game",
            pid=12345,
            start_time=datetime.now(),
        )

        assert info.game_id == "test-game"
        assert info.game_title == "Test Game"
        assert info.pid == 12345
        assert info.crash_count == 0
        assert info.last_crash is None
        assert info.cpu_percent is None
        assert info.memory_mb is None
        assert info.status == "running"

    def test_process_info_with_metrics(self):
        """Test ProcessInfo with resource metrics."""
        now = datetime.now()
        info = ProcessInfo(
            game_id="test-game",
            game_title="Test Game",
            pid=12345,
            start_time=now,
            crash_count=2,
            last_crash=now,
            cpu_percent=45.5,
            memory_mb=128.0,
            status="crashed",
        )

        assert info.crash_count == 2
        assert info.last_crash == now
        assert info.cpu_percent == 45.5
        assert info.memory_mb == 128.0
        assert info.status == "crashed"
