from datetime import timedelta

from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.enums import (
    AlertLevel,
    AuthMethod,
    AuthResult,
    CommandStatus,
    DeviceSource,
    DeviceStatus,
    DeviceType,
    GateAction,
    GateCommandType,
    GateStatus,
    IRStatus,
)
from app.models import AccessLog, Alert, Device, Gate, GateCommand, SystemSetting, utc_now


def seed_demo_data(db: Session) -> None:
    if db.query(Gate).first():
        return

    now = utc_now()
    gate = Gate(
        code="GATE_01",
        name="Cổng kiểm soát số 1",
        location="Main Entrance",
        status=GateStatus.CLOSED,
        last_action="IR confirmed passenger passed safely",
    )
    db.add(gate)
    db.flush()

    devices = [
        ("Raspberry Pi 4", DeviceType.RASPBERRY_PI, DeviceStatus.ONLINE, "Main controller online", 2),
        ("ESP32 Sensor Node", DeviceType.ESP32, DeviceStatus.ONLINE, "UART bridge ready", 5),
        ("Entry Camera", DeviceType.CAMERA, DeviceStatus.ONLINE, "RTSP stream active", 1),
        ("RFID Reader", DeviceType.RFID_READER, DeviceStatus.READY, "NFC/RFID scanner ready", 18),
        ("Servo Motor", DeviceType.SERVO, DeviceStatus.READY, "Servo in closed position", 12),
        ("IR Sensor", DeviceType.IR_SENSOR, DeviceStatus.READY, "Breakbeam clear", 9),
        ("LCD Display", DeviceType.LCD, DeviceStatus.ONLINE, "Welcome message loaded", 13),
        ("Speaker/Buzzer", DeviceType.SPEAKER, DeviceStatus.ONLINE, "Audio channel ready", 21),
    ]
    for name, device_type, status, message, seconds_ago in devices:
        db.add(
            Device(
                gate_id=gate.id,
                device_name=name,
                device_type=device_type,
                status=status,
                message=message,
                last_seen_at=now - timedelta(seconds=seconds_ago),
            )
        )

    logs = [
        (AuthMethod.FACE, "EMP-4921 (Nguyễn Văn A)", AuthResult.SUCCESS, GateAction.OPEN_GATE, DeviceSource.RASPBERRY_PI, IRStatus.PASSED, None, 4),
        (AuthMethod.QR, "VIS-8812 (Guest)", AuthResult.SUCCESS, GateAction.OPEN_GATE, DeviceSource.RASPBERRY_PI, IRStatus.PASSED, None, 12),
        (AuthMethod.RFID, "UNKNOWN", AuthResult.FAILED, GateAction.DENY, DeviceSource.ESP32, IRStatus.NO_PASSENGER, "RFID card is not registered", 18),
        (AuthMethod.FACE, "EMP-1102 (Sarah K.)", AuthResult.SUCCESS, GateAction.OPEN_GATE, DeviceSource.RASPBERRY_PI, IRStatus.PASSED, None, 28),
        (AuthMethod.QR, "VIS-8810 (Delivery)", AuthResult.SUCCESS, GateAction.OPEN_GATE, DeviceSource.RASPBERRY_PI, IRStatus.WAITING, None, 35),
        (AuthMethod.FACE, "UNKNOWN", AuthResult.FAILED, GateAction.DENY, DeviceSource.RASPBERRY_PI, IRStatus.NO_PASSENGER, "Face score below threshold", 53),
    ]
    for method, identifier, result, action, source, ir_status, error, minutes_ago in logs:
        db.add(
            AccessLog(
                gate_id=gate.id,
                method=method,
                identifier=identifier,
                result=result,
                action=action,
                device_source=source,
                ir_status=ir_status,
                snapshot_url="/snapshots/mock-face.jpg" if method == AuthMethod.FACE else None,
                error_message=error,
                created_at=now - timedelta(minutes=minutes_ago),
            )
        )

    db.add_all(
        [
            Alert(
                gate_id=gate.id,
                type="RFID_TIMEOUT",
                level=AlertLevel.WARNING,
                message="RFID Reader response timeout detected",
                source=DeviceSource.ESP32,
                created_at=now - timedelta(minutes=7),
            ),
            Alert(
                gate_id=gate.id,
                type="SERVO_SELF_TEST",
                level=AlertLevel.INFO,
                message="Servo self-test completed successfully",
                source=DeviceSource.WEB_MANUAL,
                is_resolved=True,
                created_at=now - timedelta(hours=1),
                resolved_at=now - timedelta(minutes=55),
            ),
        ]
    )

    commands = [
        (GateCommandType.OPEN_GATE, CommandStatus.SUCCESS, "Manual open executed", now - timedelta(minutes=14)),
        (GateCommandType.CLOSE_GATE, CommandStatus.SUCCESS, "Manual close executed", now - timedelta(minutes=11)),
        (GateCommandType.TEST_SERVO, CommandStatus.FAILED, "Servo fault detected", now - timedelta(minutes=3)),
        (GateCommandType.TEST_SOUND, CommandStatus.PENDING, None, now - timedelta(seconds=40)),
    ]
    for command, status, response, created_at in commands:
        db.add(
            GateCommand(
                gate_id=gate.id,
                command=command,
                status=status,
                source=DeviceSource.WEB_MANUAL,
                payload={},
                response_message=response,
                created_at=created_at,
                updated_at=created_at,
                executed_at=created_at + timedelta(seconds=2) if status != CommandStatus.PENDING else None,
            )
        )

    settings = get_settings()
    defaults = {
        "open_hold_seconds": ("8", "Thời gian giữ cửa mở trước khi chờ IR"),
        "lcd_welcome_message": ("SENTINEL GATE", "Dòng chào mừng hiển thị trên LCD"),
        "face_auth_enabled": ("true", "Bật/tắt xác thực khuôn mặt"),
        "qr_auth_enabled": ("true", "Bật/tắt xác thực QR"),
        "rfid_auth_enabled": ("true", "Bật/tắt xác thực RFID"),
        "uart_port": ("COM3", "Cổng UART kết nối ESP32"),
        "baud_rate": ("115200", "Baud rate UART"),
        "face_threshold": ("85", "Ngưỡng nhận diện khuôn mặt"),
        "device_api_key": (settings.device_api_key, "API key cho Raspberry Pi/ESP32"),
    }
    for key, (value, description) in defaults.items():
        db.add(SystemSetting(gate_id=gate.id, key=key, value=value, description=description))

    db.commit()
