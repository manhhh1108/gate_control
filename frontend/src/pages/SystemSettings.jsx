import { useCallback, useEffect, useState } from 'react';
import { Eye, Monitor, RotateCcw, Save, Shield, SlidersHorizontal, Usb } from 'lucide-react';

import SectionHeader from '../components/SectionHeader.jsx';
import { mockSettings } from '../data/mockData.js';
import { api } from '../services/api.js';

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      className={`relative h-8 w-14 rounded-full transition ${checked ? 'bg-primary' : 'bg-[#d6e1f4]'}`}
      onClick={() => onChange(!checked)}
    >
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition ${checked ? 'left-7' : 'left-1'}`} />
    </button>
  );
}

export default function SystemSettings() {
  const [settings, setSettings] = useState(mockSettings);
  const [saved, setSaved] = useState('');

  const loadSettings = useCallback(async () => {
    setSettings(await api.getSettings());
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const update = (key, value) => {
    setSettings((current) => ({ ...current, [key]: String(value) }));
  };

  const save = async () => {
    const updated = await api.updateSettings(1, settings);
    setSettings(updated);
    setSaved('Đã lưu cấu hình');
    window.setTimeout(() => setSaved(''), 2200);
  };

  const restoreDefaults = () => {
    setSettings(mockSettings);
  };

  return (
    <div>
      <SectionHeader title="System Configuration" subtitle="Cấu hình vận hành, xác thực, UART và API thiết bị." />

      <div className="grid gap-7 xl:grid-cols-[1.1fr_0.8fr]">
        <div className="space-y-7">
          <section className="soft-panel p-7">
            <div className="mb-7 flex items-center gap-4">
              <SlidersHorizontal className="h-7 w-7 text-primary" />
              <h2 className="text-3xl font-bold text-ink">Cấu hình vận hành</h2>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <label>
                <span className="label">Thời gian giữ cửa (giây)</span>
                <input className="field" type="number" min="1" value={settings.open_hold_seconds || ''} onChange={(event) => update('open_hold_seconds', event.target.value)} />
              </label>
              <label>
                <span className="label">Ngưỡng nhận diện khuôn mặt (%)</span>
                <input className="field" type="number" min="1" max="100" value={settings.face_threshold || ''} onChange={(event) => update('face_threshold', event.target.value)} />
              </label>
            </div>
          </section>

          <section className="soft-panel p-7">
            <div className="mb-7 flex items-center gap-4">
              <Monitor className="h-7 w-7 text-primary" />
              <h2 className="text-3xl font-bold text-ink">Cấu hình hiển thị LCD</h2>
            </div>
            <label>
              <span className="label">Nội dung LCD welcome message</span>
              <input className="field font-mono uppercase tracking-[0.16em]" maxLength={32} value={settings.lcd_welcome_message || ''} onChange={(event) => update('lcd_welcome_message', event.target.value)} />
            </label>
            <p className="mt-2 text-slate-600">Tối đa 32 ký tự cho bản demo web.</p>
          </section>

          <section className="soft-panel p-7">
            <div className="mb-7 flex items-center gap-4">
              <Usb className="h-7 w-7 text-primary" />
              <h2 className="text-3xl font-bold text-ink">Cấu hình kết nối UART</h2>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <label>
                <span className="label">UART Port</span>
                <select className="field" value={settings.uart_port || 'COM3'} onChange={(event) => update('uart_port', event.target.value)}>
                  <option>COM3</option>
                  <option>COM4</option>
                  <option>/dev/ttyUSB0</option>
                  <option>/dev/ttyAMA0</option>
                </select>
              </label>
              <label>
                <span className="label">Baud rate</span>
                <select className="field" value={settings.baud_rate || '115200'} onChange={(event) => update('baud_rate', event.target.value)}>
                  <option value="9600">9600 bps</option>
                  <option value="57600">57600 bps</option>
                  <option value="115200">115200 bps</option>
                  <option value="230400">230400 bps</option>
                </select>
              </label>
            </div>
          </section>
        </div>

        <div className="space-y-7">
          <section className="soft-panel p-7">
            <div className="mb-8 flex items-center gap-4">
              <Shield className="h-7 w-7 text-primary" />
              <h2 className="text-3xl font-bold text-ink">Phương thức xác thực</h2>
            </div>
            {[
              ['face_auth_enabled', 'Nhận diện khuôn mặt', 'Yêu cầu camera AI'],
              ['qr_auth_enabled', 'Quét mã QR', 'Dành cho khách vãng lai'],
              ['rfid_auth_enabled', 'Thẻ từ (RFID)', 'Tần số 13.56 MHz'],
            ].map(([key, title, subtitle]) => (
              <div key={key} className="flex items-center justify-between border-b border-line py-5 last:border-b-0">
                <div>
                  <p className="text-xl font-semibold text-ink">{title}</p>
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-slate-600">{subtitle}</p>
                </div>
                <Toggle checked={settings[key] === 'true'} onChange={(value) => update(key, value ? 'true' : 'false')} />
              </div>
            ))}
          </section>

          <section className="soft-panel p-7">
            <div className="mb-7 flex items-center gap-4">
              <Shield className="h-7 w-7 text-primary" />
              <h2 className="text-3xl font-bold text-ink">Cấu hình API</h2>
            </div>
            <label>
              <span className="label">Device API Key</span>
              <div className="relative">
                <input className="field pr-12 font-mono" type="password" value={settings.device_api_key || ''} onChange={(event) => update('device_api_key', event.target.value)} />
                <Eye className="absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
              </div>
            </label>
            <p className="mt-3 text-slate-600">Raspberry Pi và ESP32 gửi header X-API-Key khi gọi API thiết bị.</p>
          </section>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-line pt-7">
        <span className="text-success">{saved}</span>
        <div className="flex gap-4">
          <button className="btn-secondary" onClick={restoreDefaults}>
            <RotateCcw className="h-5 w-5" />
            Khôi phục mặc định
          </button>
          <button className="btn-primary" onClick={save}>
            <Save className="h-5 w-5" />
            Lưu cấu hình
          </button>
        </div>
      </div>
    </div>
  );
}
