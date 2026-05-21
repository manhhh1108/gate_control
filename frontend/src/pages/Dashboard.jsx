import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Cpu,
  DoorClosed,
  History,
  RadioTower,
  Router,
  ScanLine,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

import SectionHeader from '../components/SectionHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { gateFlow } from '../constants/status.js';
import { mockSummary } from '../data/mockData.js';
import { useDashboardSocket } from '../hooks/useDashboardSocket.js';
import { api } from '../services/api.js';
import { formatDateTime, timeAgo } from '../utils/format.js';

const deviceOrder = [
  ['RASPBERRY_PI', Cpu],
  ['ESP32', Router],
  ['CAMERA', Camera],
  ['RFID_READER', ScanLine],
  ['IR_SENSOR', ShieldCheck],
  ['SERVO', RadioTower],
  ['LCD', DoorClosed],
  ['SPEAKER', RadioTower],
];

export default function Dashboard() {
  const [summary, setSummary] = useState(mockSummary);

  const loadSummary = useCallback(async () => {
    setSummary(await api.getDashboardSummary());
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useDashboardSocket(loadSummary);

  const devicesByType = useMemo(
    () => Object.fromEntries(summary.devices.map((device) => [device.device_type, device])),
    [summary.devices],
  );

  return (
    <div>
      <SectionHeader
        title="Dashboard Tổng quan"
        subtitle="Real-time monitoring for passenger authentication, device health and gate safety."
      />

      <div className="grid gap-5 xl:grid-cols-3">
        <StatCard
          icon={CheckCircle2}
          label="Thành công hôm nay"
          value={summary.stats_today.success_count}
          tone="text-success"
          subtext="Face / QR / RFID accepted"
        />
        <StatCard
          icon={XCircle}
          label="Thất bại hôm nay"
          value={summary.stats_today.failed_count}
          tone="text-danger"
          subtext="Denied authentications"
        />
        <StatCard
          icon={AlertTriangle}
          label="Lỗi thiết bị"
          value={summary.stats_today.device_error_count}
          tone="text-warning"
          subtext="Current hardware fault count"
        />
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="panel p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-slate-500">{summary.gate.code}</p>
              <h2 className="mt-2 text-3xl font-bold text-ink">{summary.gate.name}</h2>
              <p className="mt-2 text-slate-600">{summary.gate.location}</p>
            </div>
            <StatusBadge status={summary.gate.status} className="text-sm" />
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-6">
            {gateFlow.map((status) => {
              const active = status === summary.gate.status;
              return (
                <div
                  key={status}
                  className={[
                    'rounded-lg border p-4 text-center transition',
                    active ? 'border-primary bg-[#e7f0ff] text-primary' : 'border-line bg-[#f8faff] text-slate-500',
                  ].join(' ')}
                >
                  <p className="font-mono text-[11px] uppercase leading-5 tracking-[0.14em]">{status}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-lg border border-line bg-[#eff5ff] p-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">Last action</p>
            <p className="mt-2 text-lg text-slate-800">{summary.gate.last_action}</p>
          </div>
        </section>

        <section className="panel p-7">
          <h2 className="text-2xl font-bold text-ink">Sự kiện mới nhất</h2>
          <div className="mt-5 border-b border-line pb-5">
            <div className="flex items-center justify-between gap-4">
              <StatusBadge status={summary.latest_access_log?.result || 'SUCCESS'} />
              <span className="font-mono text-sm text-slate-600">{formatDateTime(summary.latest_access_log?.created_at)}</span>
            </div>
            <p className="mt-4 text-xl font-semibold text-ink">{summary.latest_access_log?.identifier}</p>
            <p className="mt-1 text-primary">{summary.latest_access_log?.method} Auth - {summary.latest_access_log?.action}</p>
          </div>

          <h3 className="mt-5 text-xl font-bold text-ink">Cảnh báo mới nhất</h3>
          <div className="mt-4 rounded-lg border border-line bg-[#fff8ee] p-4">
            <div className="flex items-center justify-between gap-3">
              <StatusBadge status={summary.latest_alert?.level || 'INFO'} />
              <span className="font-mono text-sm text-slate-600">{timeAgo(summary.latest_alert?.created_at)}</span>
            </div>
            <p className="mt-3 font-semibold text-ink">{summary.latest_alert?.type}</p>
            <p className="mt-1 text-slate-700">{summary.latest_alert?.message}</p>
          </div>
        </section>
      </div>

      <section className="mt-7">
        <div className="mb-4 flex items-center gap-3">
          <History className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold text-ink">Hardware Overview</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {deviceOrder.map(([type, Icon]) => {
            const device = devicesByType[type];
            if (!device) return null;
            return (
              <article key={type} className="panel p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded bg-[#dfe9ff] text-primary">
                    <Icon className="h-6 w-6" />
                  </div>
                  <StatusBadge status={device.status} />
                </div>
                <h3 className="mt-4 text-xl font-bold text-ink">{device.device_name}</h3>
                <p className="mt-2 min-h-[44px] text-slate-700">{device.message}</p>
                <p className="mt-3 font-mono text-sm text-slate-700">Last seen: {timeAgo(device.last_seen_at)}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
