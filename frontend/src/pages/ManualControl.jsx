import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  DoorClosed,
  DoorOpen,
  Monitor,
  RotateCcw,
  Speaker,
  Cpu,
} from 'lucide-react';

import ConfirmModal from '../components/ConfirmModal.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { mockCommands } from '../data/mockData.js';
import { api } from '../services/api.js';
import { formatDateTime } from '../utils/format.js';

const mainActions = [
  { route: 'open', command: 'OPEN_GATE', title: 'Mở cổng', subtitle: 'Open Gate', icon: DoorOpen, tone: 'text-primary bg-[#2b75df]' },
  { route: 'close', command: 'CLOSE_GATE', title: 'Đóng cổng', subtitle: 'Close Gate', icon: DoorClosed, tone: 'text-[#9a4200] bg-[#c45a00]' },
  { route: 'reset', command: 'RESET_SYSTEM', title: 'Reset hệ thống', subtitle: 'Emergency Reset', icon: RotateCcw, tone: 'text-danger bg-[#ffd9d6]', danger: true },
];

const testActions = [
  { route: 'test-sound', command: 'TEST_SOUND', title: 'Test Âm thanh', icon: Speaker },
  { route: 'test-lcd', command: 'TEST_LCD', title: 'Test LCD Display', icon: Monitor },
  { route: 'test-servo', command: 'TEST_SERVO', title: 'Test Servo Motor', icon: Cpu },
];

export default function ManualControl() {
  const [commands, setCommands] = useState(mockCommands);
  const [pendingAction, setPendingAction] = useState(null);

  const loadCommands = useCallback(async () => {
    setCommands(await api.getCommands(1));
  }, []);

  useEffect(() => {
    loadCommands();
  }, [loadCommands]);

  const latestStatus = useMemo(() => commands[0]?.status || 'PENDING', [commands]);

  const executeAction = async () => {
    if (!pendingAction) return;
    const command = await api.createCommand(1, pendingAction.route, { requested_by: 'System Admin' });
    setCommands((current) => [command, ...current]);
    setPendingAction(null);
  };

  return (
    <div>
      <h1 className="text-5xl font-bold text-ink">Manual Control Panel</h1>

      <div className="mt-8 flex items-center gap-5 rounded-lg border border-red-300 bg-red-100 px-6 py-5 text-danger">
        <AlertTriangle className="h-7 w-7 shrink-0" />
        <p className="text-lg font-semibold">Cảnh báo: Hệ thống sẽ thực hiện lệnh ngay lập tức sau khi xác nhận. Vui lòng quan sát camera trước khi thao tác.</p>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        {mainActions.map((action) => {
          const Icon = action.icon;
          return (
            <button key={action.route} className="panel min-h-[220px] p-8 text-center transition hover:-translate-y-0.5 hover:border-primary" onClick={() => setPendingAction(action)}>
              <span className={`mx-auto flex h-24 w-24 items-center justify-center rounded-lg ${action.danger ? action.tone : `${action.tone} text-white`}`}>
                <Icon className="h-12 w-12" />
              </span>
              <span className={`mt-7 block text-4xl font-bold ${action.danger ? 'text-danger' : action.route === 'close' ? 'text-[#9a4200]' : 'text-primary'}`}>{action.title}</span>
              <span className="mt-2 block text-xl text-slate-700">{action.subtitle}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-9 grid gap-7 xl:grid-cols-[0.7fr_1.3fr]">
        <section>
          <h2 className="mb-4 border-b border-line pb-3 text-2xl font-bold text-ink">Kiểm tra phần cứng</h2>
          <div className="panel space-y-4 p-5">
            {testActions.map((action) => {
              const Icon = action.icon;
              return (
                <button key={action.route} className="flex w-full items-center justify-between rounded border border-line bg-white px-5 py-4 transition hover:bg-[#eef4ff]" onClick={() => setPendingAction(action)}>
                  <span className="flex items-center gap-5 text-lg">
                    <Icon className="h-6 w-6" />
                    {action.title}
                  </span>
                  <span className="rounded-full bg-[#e4edf8] px-4 py-2 font-mono text-xs uppercase tracking-[0.22em] text-primary">Execute</span>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
            <h2 className="text-2xl font-bold text-ink">Command Log</h2>
            <StatusBadge status={latestStatus} />
          </div>
          <div className="panel overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="bg-[#e2ebfb] font-mono text-xs uppercase tracking-[0.22em] text-slate-700">
                  <tr>
                    <th className="px-5 py-4">Timestamp</th>
                    <th className="px-5 py-4">Command</th>
                    <th className="px-5 py-4">Initiator</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {commands.slice(0, 8).map((command) => (
                    <tr key={command.id} className="border-t border-line">
                      <td className="px-5 py-4 font-mono text-sm">{formatDateTime(command.created_at)}</td>
                      <td className={command.status === 'FAILED' ? 'px-5 py-4 font-mono text-danger' : 'px-5 py-4 font-mono text-primary'}>{command.command}</td>
                      <td className="px-5 py-4">{command.source === 'WEB_MANUAL' ? 'Admin Terminal' : command.source}</td>
                      <td className="px-5 py-4"><StatusBadge status={command.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.title}
        message={`Bạn có chắc muốn gửi lệnh ${pendingAction?.command} tới Gate 01?`}
        confirmLabel="Gửi lệnh"
        danger={pendingAction?.danger}
        onCancel={() => setPendingAction(null)}
        onConfirm={executeAction}
      />
    </div>
  );
}
