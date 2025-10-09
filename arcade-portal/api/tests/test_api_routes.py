import pytest
from httpx import AsyncClient, ASGITransport

from app.main import create_app
from app.config import Settings


@pytest.mark.asyncio
async def test_list_games_with_default_directories(tmp_path, monkeypatch):
    # create temporary game directory
    game_dir = tmp_path / "ExampleGame"
    game_dir.mkdir()
    (game_dir / "main.py").write_text("print('game')")

    settings = Settings(game_directories=[tmp_path])
    app = create_app(settings)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as client:
        response = await client.get("/api/v1/games")

    assert response.status_code == 200
    data = response.json()
    assert len(data["games"]) == 1
    assert data["games"][0]["id"] == "examplegame"
    assert data["cached"] is False
    assert data["cached_at"] is not None


@pytest.mark.asyncio
async def test_launch_and_stop(tmp_path):
    game_dir = tmp_path / "GameOne"
    game_dir.mkdir()
    (game_dir / "main.py").write_text("import time\nprint('running')\ntime.sleep(2)")

    settings = Settings(game_directories=[tmp_path])
    app = create_app(settings)

    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as client:
        list_resp = await client.get("/api/v1/games")
        game_id = list_resp.json()["games"][0]["id"]

        launch_resp = await client.post(f"/api/v1/games/{game_id}/launch")
        assert launch_resp.status_code == 200

        health_resp = await client.get("/api/v1/health")
        assert game_id in health_resp.json()["running_games"]

        stop_resp = await client.post(f"/api/v1/games/{game_id}/stop")
        final_health = await client.get("/api/v1/health")
        assert game_id not in final_health.json()["running_games"]

    assert stop_resp.status_code == 200
    assert stop_resp.json()["status"] == "stopped"
