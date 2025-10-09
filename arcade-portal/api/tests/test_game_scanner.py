from pathlib import Path

import pytest

from app.game_scanner import GameScanner


@pytest.mark.asyncio
async def test_scanner_detects_python_game(tmp_path: Path):
    game_dir = tmp_path / "SamplePythonGame"
    game_dir.mkdir()
    (game_dir / "main.py").write_text("print('Hello')")
    (game_dir / "game_metadata.json").write_text(
        '{"name": "Sample Game", "players": "1-2", "controls_required": ["joystick"], "metadata": {"genre": "action"}}'
    )

    scanner = GameScanner([tmp_path])
    games = await scanner.scan()

    assert len(games) == 1
    game = games[0]
    assert game.id == "samplepythongame"
    assert game.metadata.players == "1-2"
    assert game.metadata.genre == "action"

    cached_at = scanner.cached_timestamp()
    assert cached_at is not None

    # Remove the directory and ensure cached results are used
    for entry in tmp_path.iterdir():
        if entry.is_dir():
            for child in entry.iterdir():
                child.unlink()
            entry.rmdir()

    cached_games = await scanner.scan()
    assert len(cached_games) == 1
    assert cached_games[0].id == "samplepythongame"
