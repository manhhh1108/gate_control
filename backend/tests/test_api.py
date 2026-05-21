import os
import sys
from pathlib import Path

os.environ["DATABASE_URL"] = "sqlite:///./test_gate_control.db"
os.environ["DEVICE_API_KEY"] = "test-device-key"
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

db_file = Path("test_gate_control.db")
if db_file.exists():
    db_file.unlink()

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_dashboard_summary_returns_seeded_gate_and_stats(client):
    response = client.get("/api/dashboard/summary")

    assert response.status_code == 200
    payload = response.json()
    assert payload["gate"]["code"] == "GATE_01"
    assert payload["stats_today"]["success_count"] >= 1
    assert any(device["device_type"] == "RASPBERRY_PI" for device in payload["devices"])


def test_device_endpoint_requires_api_key(client):
    response = client.post(
        "/api/gates/1/status",
        json={"status": "OPENED", "last_action": "Manual API test"},
    )

    assert response.status_code == 401


def test_access_log_create_with_api_key(client):
    response = client.post(
        "/api/access-logs",
        headers={"X-API-Key": "test-device-key"},
        json={
            "gate_id": 1,
            "method": "FACE",
            "identifier": "EMP-TEST",
            "result": "SUCCESS",
            "action": "OPEN_GATE",
            "device_source": "RASPBERRY_PI",
            "ir_status": "PASSED",
            "snapshot_url": "/mock/snapshot.jpg",
            "error_message": None,
        },
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["identifier"] == "EMP-TEST"
    assert payload["result"] == "SUCCESS"


def test_command_pending_and_ack_flow_requires_device_key(client):
    created = client.post("/api/gates/1/commands/open").json()

    pending = client.get(
        "/api/gates/1/commands/pending",
        headers={"X-API-Key": "test-device-key"},
    )
    assert pending.status_code == 200
    assert any(command["id"] == created["id"] for command in pending.json())

    ack = client.post(
        f"/api/gates/1/commands/{created['id']}/ack",
        headers={"X-API-Key": "test-device-key"},
        json={"status": "SUCCESS", "response_message": "Servo opened"},
    )
    assert ack.status_code == 200
    assert ack.json()["status"] == "SUCCESS"


def test_settings_can_be_read_and_updated(client):
    current = client.get("/api/settings")
    assert current.status_code == 200
    assert current.json()["device_api_key"] == "test-device-key"

    updated = client.put(
        "/api/gates/1/settings",
        json={"open_hold_seconds": "12", "lcd_welcome_message": "WELCOME TEST"},
    )

    assert updated.status_code == 200
    assert updated.json()["open_hold_seconds"] == "12"
    assert updated.json()["lcd_welcome_message"] == "WELCOME TEST"
