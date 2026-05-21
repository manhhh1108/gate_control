from enum import Enum


class GateStatus(str, Enum):
    CLOSED = "CLOSED"
    OPENING = "OPENING"
    OPENED = "OPENED"
    WAITING_PASSENGER = "WAITING_PASSENGER"
    CLOSING = "CLOSING"
    ERROR = "ERROR"


class AuthMethod(str, Enum):
    FACE = "FACE"
    QR = "QR"
    RFID = "RFID"


class AuthResult(str, Enum):
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"


class GateAction(str, Enum):
    OPEN_GATE = "OPEN_GATE"
    DENY = "DENY"
    CLOSE_GATE = "CLOSE_GATE"


class DeviceSource(str, Enum):
    RASPBERRY_PI = "RASPBERRY_PI"
    ESP32 = "ESP32"
    WEB_MANUAL = "WEB_MANUAL"


class IRStatus(str, Enum):
    PASSED = "PASSED"
    WAITING = "WAITING"
    TIMEOUT = "TIMEOUT"
    NO_PASSENGER = "NO_PASSENGER"


class DeviceType(str, Enum):
    RASPBERRY_PI = "RASPBERRY_PI"
    ESP32 = "ESP32"
    CAMERA = "CAMERA"
    RFID_READER = "RFID_READER"
    SERVO = "SERVO"
    IR_SENSOR = "IR_SENSOR"
    LCD = "LCD"
    SPEAKER = "SPEAKER"


class DeviceStatus(str, Enum):
    ONLINE = "ONLINE"
    OFFLINE = "OFFLINE"
    READY = "READY"
    SCANNING = "SCANNING"
    ERROR = "ERROR"


class GateCommandType(str, Enum):
    OPEN_GATE = "OPEN_GATE"
    CLOSE_GATE = "CLOSE_GATE"
    RESET_SYSTEM = "RESET_SYSTEM"
    TEST_SOUND = "TEST_SOUND"
    TEST_LCD = "TEST_LCD"
    TEST_SERVO = "TEST_SERVO"


class CommandStatus(str, Enum):
    PENDING = "PENDING"
    SENT = "SENT"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"
    TIMEOUT = "TIMEOUT"


class AlertLevel(str, Enum):
    INFO = "INFO"
    WARNING = "WARNING"
    ERROR = "ERROR"
    CRITICAL = "CRITICAL"
