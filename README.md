# Sentinel Gate Control

Web dashboard demo cho hệ thống giám sát cổng kiểm soát hành khách tự động.

## Cấu trúc

- `backend/`: FastAPI, SQLAlchemy, SQLite, seed data, REST API và WebSocket `/ws/dashboard`.
- `frontend/`: React + Vite + Tailwind CSS, React Router, Axios, mock fallback khi backend chưa chạy.
- `screen*.png`: ảnh design gốc dùng làm reference giao diện.

## Chạy backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API docs: `http://localhost:8000/docs`

Device endpoints cần header:

```http
X-API-Key: demo-device-api-key
```

## Chạy frontend

```bash
cd frontend
npm install
npm run dev
```

Dashboard: `http://localhost:5173`

## API chính

- `GET /api/dashboard/summary`
- `GET /api/gates`
- `GET /api/gates/{gate_id}`
- `GET /api/gates/{gate_id}/status`
- `POST /api/gates/{gate_id}/status`
- `GET /api/access-logs`
- `GET /api/access-logs/{id}`
- `POST /api/access-logs`
- `GET /api/devices`
- `GET /api/devices/{id}`
- `POST /api/devices/status`
- `GET /api/alerts`
- `POST /api/alerts`
- `PUT /api/alerts/{id}/resolve`
- `GET /api/gates/{gate_id}/commands`
- `POST /api/gates/{gate_id}/commands/open`
- `POST /api/gates/{gate_id}/commands/close`
- `POST /api/gates/{gate_id}/commands/reset`
- `POST /api/gates/{gate_id}/commands/test-sound`
- `POST /api/gates/{gate_id}/commands/test-lcd`
- `POST /api/gates/{gate_id}/commands/test-servo`
- `GET /api/gates/{gate_id}/commands/pending`
- `POST /api/gates/{gate_id}/commands/{command_id}/ack`
- `GET /api/settings`
- `PUT /api/settings`
- `GET /api/gates/{gate_id}/settings`
- `PUT /api/gates/{gate_id}/settings`

## WebSocket events

Frontend có thể nghe `/ws/dashboard` để nhận:

- `gate.status_changed`
- `device.status_changed`
- `access_log.created`
- `alert.created`
- `command.status_changed`
