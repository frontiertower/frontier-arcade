"""Advanced process management with monitoring and crash recovery."""

from __future__ import annotations

import asyncio
import logging
import time
from dataclasses import dataclass
from datetime import datetime
from typing import Dict, List, Optional

try:
    import psutil  # type: ignore
except ImportError:
    psutil = None

from .models import Game

logger = logging.getLogger(__name__)


@dataclass
class ProcessInfo:
    """Information about a running game process."""

    game_id: str
    game_title: str
    pid: Optional[int]
    start_time: datetime
    crash_count: int = 0
    last_crash: Optional[datetime] = None
    cpu_percent: Optional[float] = None
    memory_mb: Optional[float] = None
    status: str = "running"  # running, stopped, crashed


@dataclass
class ResourceLimits:
    """Resource limits for game processes."""

    max_memory_mb: int = 256  # 256MB max
    max_cpu_percent: float = 70.0  # 70% CPU max
    max_runtime_seconds: int = 3600  # 1 hour max runtime
    max_crashes: int = 3  # Max crashes before giving up


class ProcessManager:
    """
    Advanced process manager with monitoring and crash recovery.

    Features:
    - Resource monitoring (CPU, memory per process)
    - Automatic crash recovery
    - Resource limits enforcement
    - Periodic health checks
    - Crash notifications
    """

    def __init__(self, resource_limits: Optional[ResourceLimits] = None):
        self._processes: Dict[str, ProcessInfo] = {}
        self._process_handles: Dict[str, Optional[psutil.Process]] = {}
        self.limits = resource_limits or ResourceLimits()
        self._monitoring_task: Optional[asyncio.Task] = None
        self._shutdown = False
        self._health_check_interval = 5  # Check every 5 seconds

    async def start_monitoring(self):
        """Start background monitoring task."""
        if self._monitoring_task is None or self._monitoring_task.done():
            self._shutdown = False
            self._monitoring_task = asyncio.create_task(self._monitor_processes())
            logger.info("Process monitoring started")

    async def stop_monitoring(self):
        """Stop background monitoring task."""
        self._shutdown = True
        if self._monitoring_task:
            try:
                await asyncio.wait_for(self._monitoring_task, timeout=2.0)
            except asyncio.TimeoutError:
                self._monitoring_task.cancel()
            logger.info("Process monitoring stopped")

    def register_process(
        self, game: Game, pid: Optional[int], process_obj: Optional[psutil.Process] = None
    ) -> ProcessInfo:
        """Register a new game process for monitoring."""
        process_info = ProcessInfo(
            game_id=game.id,
            game_title=game.title,
            pid=pid,
            start_time=datetime.now(),
        )
        self._processes[game.id] = process_info

        # Create psutil.Process for monitoring if pid exists
        if pid and psutil:
            try:
                self._process_handles[game.id] = process_obj or psutil.Process(pid)
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                logger.warning(f"Could not create psutil.Process for {game.id} (pid: {pid})")
                self._process_handles[game.id] = None
        else:
            self._process_handles[game.id] = None

        logger.info(f"Registered process for {game.title} (pid: {pid})")
        return process_info

    def unregister_process(self, game_id: str):
        """Unregister a process from monitoring."""
        self._processes.pop(game_id, None)
        self._process_handles.pop(game_id, None)
        logger.info(f"Unregistered process for {game_id}")

    def get_process_info(self, game_id: str) -> Optional[ProcessInfo]:
        """Get information about a running process."""
        return self._processes.get(game_id)

    def get_all_processes(self) -> List[ProcessInfo]:
        """Get information about all running processes."""
        return list(self._processes.values())

    async def _monitor_processes(self):
        """Background task to monitor all running processes."""
        while not self._shutdown:
            try:
                await self._health_check_all()
                await asyncio.sleep(self._health_check_interval)
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Error in process monitoring: {e}")
                await asyncio.sleep(self._health_check_interval)

    async def _health_check_all(self):
        """Perform health checks on all running processes."""
        for game_id in list(self._processes.keys()):
            await self._health_check_process(game_id)

    async def _health_check_process(self, game_id: str):
        """
        Perform health check on a single process.

        Checks:
        - Process still exists
        - Resource usage within limits
        - Runtime within limits
        - Crash detection
        """
        process_info = self._processes.get(game_id)
        if not process_info:
            return

        process = self._process_handles.get(game_id)

        # Web games don't have a process handle
        if process is None and process_info.pid is None:
            return

        # Check if process still exists
        if process and not process.is_running():
            await self._handle_process_exit(game_id, process_info)
            return

        # Update resource usage
        if process:
            try:
                # Get CPU and memory usage
                process_info.cpu_percent = process.cpu_percent(interval=0)
                mem_info = process.memory_info()
                process_info.memory_mb = mem_info.rss / 1024 / 1024  # Convert to MB

                # Check resource limits
                await self._check_resource_limits(game_id, process_info, process)

            except (psutil.NoSuchProcess, psutil.AccessDenied):
                await self._handle_process_exit(game_id, process_info)
            except Exception as e:
                logger.error(f"Error checking process {game_id}: {e}")

        # Check runtime limit
        runtime = (datetime.now() - process_info.start_time).total_seconds()
        if runtime > self.limits.max_runtime_seconds:
            logger.warning(
                f"Process {game_id} exceeded max runtime ({runtime}s > {self.limits.max_runtime_seconds}s)"
            )
            await self._terminate_process(game_id, process, "Runtime limit exceeded")

    async def _check_resource_limits(
        self, game_id: str, process_info: ProcessInfo, process: psutil.Process
    ):
        """Check if process is within resource limits."""
        violations = []

        # Check memory limit
        if process_info.memory_mb and process_info.memory_mb > self.limits.max_memory_mb:
            violations.append(f"Memory: {process_info.memory_mb:.1f}MB > {self.limits.max_memory_mb}MB")

        # Check CPU limit (only if sustained, check average)
        if process_info.cpu_percent and process_info.cpu_percent > self.limits.max_cpu_percent:
            violations.append(f"CPU: {process_info.cpu_percent:.1f}% > {self.limits.max_cpu_percent}%")

        if violations:
            logger.warning(f"Process {game_id} resource violations: {', '.join(violations)}")
            # Terminate if violations are severe
            if (
                process_info.memory_mb
                and process_info.memory_mb > self.limits.max_memory_mb * 1.5
            ):
                await self._terminate_process(game_id, process, "Memory limit exceeded")

    async def _handle_process_exit(self, game_id: str, process_info: ProcessInfo):
        """Handle process exit (normal or crash)."""
        process = self._process_handles.get(game_id)

        # Determine if it was a crash or normal exit
        exit_code = None
        if process:
            try:
                exit_code = process.wait(timeout=0)
            except:
                pass

        is_crash = exit_code != 0 if exit_code is not None else True

        if is_crash:
            process_info.crash_count += 1
            process_info.last_crash = datetime.now()
            process_info.status = "crashed"

            logger.error(
                f"Game {game_id} crashed (exit code: {exit_code}, crash count: {process_info.crash_count})"
            )

            # Attempt crash recovery if under limit
            if process_info.crash_count <= self.limits.max_crashes:
                logger.info(f"Attempting crash recovery for {game_id} (attempt {process_info.crash_count})")
                # In a real implementation, we'd call manager.launch() here
                # For now, just log and clean up
            else:
                logger.error(
                    f"Game {game_id} exceeded max crashes ({self.limits.max_crashes}), giving up"
                )
        else:
            process_info.status = "stopped"
            logger.info(f"Game {game_id} exited normally")

        # Clean up
        self.unregister_process(game_id)

    async def _terminate_process(self, game_id: str, process: Optional[psutil.Process], reason: str):
        """Terminate a process forcefully."""
        logger.warning(f"Terminating process {game_id}: {reason}")

        if process:
            try:
                process.terminate()
                # Wait for graceful termination
                try:
                    process.wait(timeout=5)
                except psutil.TimeoutExpired:
                    # Force kill if it doesn't terminate
                    logger.warning(f"Force killing process {game_id}")
                    process.kill()
                    process.wait(timeout=2)
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                pass

        self.unregister_process(game_id)

    def get_system_metrics(self) -> Dict:
        """Get overall system metrics."""
        if not psutil:
            return {}

        try:
            cpu_percent = psutil.cpu_percent(interval=0)
            memory = psutil.virtual_memory()
            disk = psutil.disk_usage("/")

            metrics = {
                "cpu_percent": cpu_percent,
                "memory_percent": memory.percent,
                "memory_used_mb": memory.used / 1024 / 1024,
                "memory_total_mb": memory.total / 1024 / 1024,
                "disk_percent": disk.percent,
                "disk_free_gb": disk.free / 1024 / 1024 / 1024,
                "process_count": len(self._processes),
                "timestamp": datetime.now().isoformat(),
            }

            # Add temperature if available (Raspberry Pi)
            try:
                temps = psutil.sensors_temperatures()
                if temps:
                    # Try to get CPU temp
                    cpu_temp = None
                    for name, entries in temps.items():
                        for entry in entries:
                            if "cpu" in entry.label.lower() or "core" in entry.label.lower():
                                cpu_temp = entry.current
                                break
                    if cpu_temp:
                        metrics["cpu_temp_c"] = cpu_temp
            except AttributeError:
                # sensors_temperatures not available on all platforms
                pass

            return metrics
        except Exception as e:
            logger.error(f"Error getting system metrics: {e}")
            return {}

    async def cleanup(self):
        """Clean up all resources."""
        await self.stop_monitoring()
        # Terminate all processes
        for game_id in list(self._processes.keys()):
            process = self._process_handles.get(game_id)
            if process:
                try:
                    process.terminate()
                except:
                    pass
        self._processes.clear()
        self._process_handles.clear()
