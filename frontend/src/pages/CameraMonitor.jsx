import { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, DoorOpen, Lock, QrCode, ScanFace } from 'lucide-react';

import SectionHeader from '../components/SectionHeader.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { mockAccessLogs } from '../data/mockData.js';
import { api } from '../services/api.js';
import { formatDateTime, formatTime } from '../utils/format.js';

export default function CameraMonitor() {
  const [logs, setLogs] = useState(mockAccessLogs);

  const loadLogs = useCallback(async () => {
    const response = await api.getAccessLogs({ page: 1, page_size: 5 });
    setLogs(response.items);
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const latestVision = useMemo(
    () => logs.find((log) => log.method === 'FACE' || log.method === 'QR') || logs[0],
    [logs],
  );

  const commandStatus = latestVision?.result === 'SUCCESS' ? 'SENT' : 'FAILED';

  return (
    <div>
      <SectionHeader title="Main Entrance Gate" subtitle="Camera feed mock UI for Face and QR authentication." />

      <div className="grid gap-7 xl:grid-cols-[1.25fr_0.75fr]">
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-ink">CAM-01 Live Feed</h2>
            <div className="flex items-center gap-3 font-mono text-sm uppercase tracking-[0.22em] text-danger">
              <span className="h-3 w-3 rounded-full bg-danger" />
              Recording
            </div>
          </div>

          <div className="panel overflow-hidden bg-[#03080a] p-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded border border-slate-700 bg-[radial-gradient(circle_at_center,#23383b_0,#0a1618_48%,#030707_100%)]">
              <div className="absolute left-5 top-5 flex gap-3">
                <span className="border border-slate-500 bg-black/60 px-4 py-2 font-mono text-sm uppercase tracking-[0.18em] text-white">
                  <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-400" />
                  Live - 1080p
                </span>
                <span className="border border-slate-500 bg-black/60 px-4 py-2 font-mono text-sm uppercase tracking-[0.18em] text-white">CAM-01</span>
              </div>

              <div className="absolute inset-x-[12%] bottom-[17%] top-[22%] rounded-t-[46px] border-[10px] border-black/50 bg-gradient-to-b from-slate-950/50 to-slate-900/70 shadow-2xl" />
              <div className="absolute left-[43%] top-[30%] h-[45%] w-[18%] border-2 border-dashed border-primary bg-primary/5" />
              <div className="absolute left-[43%] top-[74%] bg-primary px-2 py-1 font-mono text-xs font-bold uppercase tracking-[0.12em] text-white">
                {latestVision?.method === 'QR' ? 'QR_DETECT' : 'FACE_DETECT'}: 98%
              </div>
              <div className="absolute bottom-6 left-6 border border-slate-600 bg-black/70 px-4 py-2 font-mono text-sm text-white">
                {formatDateTime(new Date().toISOString())}
              </div>
            </div>
          </div>

          <div className="panel mt-5 grid gap-4 p-4 md:grid-cols-4">
            <button className="btn-secondary bg-[#dfe9ff]"><Camera className="h-5 w-5" />Cam 1 Main</button>
            <button className="btn-secondary"><Camera className="h-5 w-5" />Cam 2 Rear</button>
            <button className="btn-danger"><Lock className="h-5 w-5" />Emergency Lock</button>
            <button className="btn-primary"><DoorOpen className="h-5 w-5" />Manual Open</button>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="panel border-t-4 border-t-emerald-500 p-7">
            <div className="flex items-start justify-between gap-4">
              <StatusBadge status={latestVision?.result || 'SUCCESS'} />
              <span className="font-mono text-sm text-slate-800">{formatTime(latestVision?.created_at)}</span>
            </div>

            <div className="mt-6 flex gap-4">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded border border-line bg-gradient-to-br from-slate-800 to-slate-300">
                {latestVision?.method === 'QR' ? <QrCode className="h-10 w-10 text-white" /> : <ScanFace className="h-10 w-10 text-white" />}
              </div>
              <div>
                <p className="font-mono text-sm uppercase tracking-[0.2em] text-slate-600">Định danh</p>
                <h3 className="mt-2 text-2xl font-bold text-ink">{latestVision?.identifier}</h3>
                <p className="mt-1 text-primary">{latestVision?.method} Auth</p>
              </div>
            </div>

            <div className="mt-7 border-t border-line pt-5">
              <p className="font-mono text-sm uppercase tracking-[0.2em] text-slate-700">Lệnh ESP32</p>
              <div className="mt-3 rounded border border-line bg-[#eef3ff] p-4 font-mono text-sm">
                CMD_OPEN_GATE <span className={commandStatus === 'SENT' ? 'text-success' : 'text-danger'}>{commandStatus}</span>
              </div>
            </div>
          </section>

          <section className="panel overflow-hidden">
            <h3 className="border-b border-line bg-[#e5edfb] px-5 py-4 font-mono text-sm uppercase tracking-[0.22em] text-slate-700">Lịch sử gần đây</h3>
            {logs.slice(0, 4).map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 last:border-b-0">
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded border border-line bg-white text-primary">
                    {log.method === 'QR' ? <QrCode className="h-6 w-6" /> : <ScanFace className="h-6 w-6" />}
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{log.identifier}</p>
                    <p className={log.result === 'SUCCESS' ? 'text-sm text-success' : 'text-sm text-danger'}>{log.result} - {log.method}</p>
                  </div>
                </div>
                <span className="font-mono text-sm text-slate-700">{formatTime(log.created_at)}</span>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );
}
