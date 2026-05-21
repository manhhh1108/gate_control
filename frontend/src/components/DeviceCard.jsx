import {
  Camera,
  Cpu,
  Monitor,
  Radio,
  Router,
  ScanLine,
  Speaker,
  Wifi,
} from 'lucide-react';

import StatusBadge from './StatusBadge.jsx';
import { timeAgo } from '../utils/format.js';

const deviceIcons = {
  RASPBERRY_PI: Cpu,
  ESP32: Router,
  CAMERA: Camera,
  RFID_READER: ScanLine,
  SERVO: Radio,
  IR_SENSOR: Wifi,
  LCD: Monitor,
  SPEAKER: Speaker,
};

export default function DeviceCard({ device, onCheck, onReset }) {
  const Icon = deviceIcons[device.device_type] || Cpu;
  const isError = device.status === 'ERROR';
  const isOffline = device.status === 'OFFLINE';

  return (
    <article className={`panel relative overflow-hidden p-6 ${isError ? 'border-red-300' : ''}`}>
      <div className={`absolute inset-x-0 top-0 h-1.5 ${isError ? 'bg-danger' : isOffline ? 'bg-slate-400' : 'bg-emerald-500'}`} />
      <div className="flex items-start justify-between gap-4">
        <div className={`flex h-16 w-16 items-center justify-center rounded bg-[#dfe9ff] ${isError ? 'text-danger' : 'text-primary'}`}>
          <Icon className="h-8 w-8" />
        </div>
        <StatusBadge status={device.status} />
      </div>
      <h3 className="mt-6 text-2xl font-bold text-ink">{device.device_name}</h3>
      <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-slate-500">{device.device_type}</p>
      <p className="mt-4 min-h-[52px] text-lg leading-7 text-slate-700">{device.message || 'No message'}</p>
      <p className="mt-5 font-mono text-sm text-slate-800">Last update: {timeAgo(device.last_seen_at)}</p>
      <div className="mt-6 flex gap-3">
        <button className="btn-primary flex-1" onClick={() => onCheck?.(device)}>
          {isError ? 'Diagnose' : 'Ping'}
        </button>
        <button className={isError ? 'btn-danger flex-1' : 'btn-secondary flex-1'} onClick={() => onReset?.(device)}>
          Reset
        </button>
      </div>
    </article>
  );
}
