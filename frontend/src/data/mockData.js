const isoAgo = (minutes) => new Date(Date.now() - minutes * 60 * 1000).toISOString();

export const mockDevices = [
  { id: 1, gate_id: 1, device_name: 'Raspberry Pi 4', device_type: 'RASPBERRY_PI', status: 'ONLINE', last_seen_at: isoAgo(0.04), message: 'Main controller online' },
  { id: 2, gate_id: 1, device_name: 'ESP32 Sensor Node', device_type: 'ESP32', status: 'ONLINE', last_seen_at: isoAgo(0.08), message: 'UART bridge ready' },
  { id: 3, gate_id: 1, device_name: 'Entry Camera', device_type: 'CAMERA', status: 'ONLINE', last_seen_at: isoAgo(0.02), message: 'RTSP stream active' },
  { id: 4, gate_id: 1, device_name: 'RFID Reader', device_type: 'RFID_READER', status: 'READY', last_seen_at: isoAgo(4), message: 'NFC/RFID scanner ready' },
  { id: 5, gate_id: 1, device_name: 'Servo Motor', device_type: 'SERVO', status: 'READY', last_seen_at: isoAgo(0.2), message: 'Servo in closed position' },
  { id: 6, gate_id: 1, device_name: 'IR Sensor', device_type: 'IR_SENSOR', status: 'READY', last_seen_at: isoAgo(0.15), message: 'Breakbeam clear' },
  { id: 7, gate_id: 1, device_name: 'LCD Display', device_type: 'LCD', status: 'ONLINE', last_seen_at: isoAgo(0.22), message: 'Welcome message loaded' },
  { id: 8, gate_id: 1, device_name: 'Speaker/Buzzer', device_type: 'SPEAKER', status: 'ONLINE', last_seen_at: isoAgo(0.35), message: 'Audio channel ready' },
];

export const mockAccessLogs = [
  { id: 1, gate_id: 1, method: 'FACE', identifier: 'EMP-4921 (Nguyễn Văn A)', result: 'SUCCESS', action: 'OPEN_GATE', device_source: 'RASPBERRY_PI', ir_status: 'PASSED', snapshot_url: '/mock/face-a.jpg', error_message: null, created_at: isoAgo(4) },
  { id: 2, gate_id: 1, method: 'QR', identifier: 'VIS-8812 (Guest)', result: 'SUCCESS', action: 'OPEN_GATE', device_source: 'RASPBERRY_PI', ir_status: 'PASSED', snapshot_url: null, error_message: null, created_at: isoAgo(12) },
  { id: 3, gate_id: 1, method: 'RFID', identifier: 'UNKNOWN', result: 'FAILED', action: 'DENY', device_source: 'ESP32', ir_status: 'NO_PASSENGER', snapshot_url: null, error_message: 'RFID card is not registered', created_at: isoAgo(18) },
  { id: 4, gate_id: 1, method: 'FACE', identifier: 'EMP-1102 (Sarah K.)', result: 'SUCCESS', action: 'OPEN_GATE', device_source: 'RASPBERRY_PI', ir_status: 'PASSED', snapshot_url: '/mock/face-b.jpg', error_message: null, created_at: isoAgo(28) },
  { id: 5, gate_id: 1, method: 'QR', identifier: 'VIS-8810 (Delivery)', result: 'SUCCESS', action: 'OPEN_GATE', device_source: 'RASPBERRY_PI', ir_status: 'WAITING', snapshot_url: null, error_message: null, created_at: isoAgo(35) },
  { id: 6, gate_id: 1, method: 'FACE', identifier: 'UNKNOWN', result: 'FAILED', action: 'DENY', device_source: 'RASPBERRY_PI', ir_status: 'NO_PASSENGER', snapshot_url: '/mock/face-failed.jpg', error_message: 'Face score below threshold', created_at: isoAgo(53) },
];

export const mockAlerts = [
  { id: 1, gate_id: 1, type: 'RFID_TIMEOUT', level: 'WARNING', message: 'RFID Reader response timeout detected', source: 'ESP32', is_resolved: false, created_at: isoAgo(7), resolved_at: null },
  { id: 2, gate_id: 1, type: 'SERVO_SELF_TEST', level: 'INFO', message: 'Servo self-test completed successfully', source: 'WEB_MANUAL', is_resolved: true, created_at: isoAgo(60), resolved_at: isoAgo(55) },
];

export const mockCommands = [
  { id: 1, gate_id: 1, command: 'TEST_SOUND', status: 'PENDING', source: 'WEB_MANUAL', payload: {}, response_message: null, created_at: isoAgo(1), updated_at: isoAgo(1), executed_at: null },
  { id: 2, gate_id: 1, command: 'OPEN_GATE', status: 'SUCCESS', source: 'WEB_MANUAL', payload: {}, response_message: 'Manual open executed', created_at: isoAgo(14), updated_at: isoAgo(14), executed_at: isoAgo(14) },
  { id: 3, gate_id: 1, command: 'CLOSE_GATE', status: 'SUCCESS', source: 'WEB_MANUAL', payload: {}, response_message: 'Manual close executed', created_at: isoAgo(11), updated_at: isoAgo(11), executed_at: isoAgo(11) },
  { id: 4, gate_id: 1, command: 'TEST_SERVO', status: 'FAILED', source: 'WEB_MANUAL', payload: {}, response_message: 'Servo fault detected', created_at: isoAgo(3), updated_at: isoAgo(3), executed_at: isoAgo(3) },
];

export const mockSummary = {
  gate: {
    id: 1,
    code: 'GATE_01',
    name: 'Cổng kiểm soát số 1',
    location: 'Main Entrance',
    status: 'CLOSED',
    last_action: 'IR confirmed passenger passed safely',
    created_at: isoAgo(500),
    updated_at: isoAgo(1),
  },
  devices: mockDevices,
  latest_access_log: mockAccessLogs[0],
  latest_alert: mockAlerts[0],
  stats_today: {
    success_count: 4,
    failed_count: 2,
    device_error_count: 0,
  },
};

export const mockSettings = {
  open_hold_seconds: '8',
  lcd_welcome_message: 'SENTINEL GATE',
  face_auth_enabled: 'true',
  qr_auth_enabled: 'true',
  rfid_auth_enabled: 'true',
  uart_port: 'COM3',
  baud_rate: '115200',
  face_threshold: '85',
  device_api_key: 'demo-device-api-key',
};
