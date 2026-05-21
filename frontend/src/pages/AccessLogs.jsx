import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Download, Search, SlidersHorizontal } from 'lucide-react';

import StatusBadge from '../components/StatusBadge.jsx';
import { mockAccessLogs } from '../data/mockData.js';
import { api } from '../services/api.js';
import { formatDateTime, todayInputValue } from '../utils/format.js';

const methodOptions = ['', 'FACE', 'QR', 'RFID'];
const resultOptions = ['', 'SUCCESS', 'FAILED'];

export default function AccessLogs() {
  const [filters, setFilters] = useState({
    search: '',
    date: '',
    method: '',
    result: '',
    page: 1,
    page_size: 5,
  });
  const [payload, setPayload] = useState({
    items: mockAccessLogs,
    total: mockAccessLogs.length,
    page: 1,
    page_size: 5,
    pages: 1,
  });

  const loadLogs = useCallback(async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
    setPayload(await api.getAccessLogs(params));
  }, [filters]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const filteredItems = useMemo(() => {
    const search = filters.search.toLowerCase();
    return payload.items.filter((log) => {
      const matchesSearch = !search || [log.identifier, log.error_message, log.device_source].some((value) => String(value || '').toLowerCase().includes(search));
      const matchesMethod = !filters.method || log.method === filters.method;
      const matchesResult = !filters.result || log.result === filters.result;
      return matchesSearch && matchesMethod && matchesResult;
    });
  }, [payload.items, filters]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value, page: key === 'page' ? value : 1 }));
  };

  return (
    <div>
      <section className="panel mb-7 flex flex-wrap items-center gap-4 p-6">
        <div className="relative w-full md:w-[320px]">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
          <input
            className="field bg-white pl-12"
            placeholder="Search ID or Name..."
            value={filters.search}
            onChange={(event) => updateFilter('search', event.target.value)}
          />
        </div>
        <div className="relative w-full md:w-[220px]">
          <input
            type="date"
            className="field bg-white pr-12"
            value={filters.date}
            max={todayInputValue()}
            onChange={(event) => updateFilter('date', event.target.value)}
          />
          <CalendarDays className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
        </div>
        <div className="relative w-full md:w-[190px]">
          <select className="field bg-white" value={filters.method} onChange={(event) => updateFilter('method', event.target.value)}>
            {methodOptions.map((method) => (
              <option key={method} value={method}>{method || 'All Methods'}</option>
            ))}
          </select>
          <SlidersHorizontal className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
        </div>
        <select className="field w-full bg-white md:w-[170px]" value={filters.result} onChange={(event) => updateFilter('result', event.target.value)}>
          {resultOptions.map((result) => (
            <option key={result} value={result}>{result || 'All Results'}</option>
          ))}
        </select>
        <div className="ml-auto flex gap-3">
          <button className="btn-primary bg-[#0f8a42] hover:bg-[#0c7336]">
            <Download className="h-5 w-5" />
            Export Excel
          </button>
          <button className="btn-secondary">
            <Download className="h-5 w-5" />
            PDF
          </button>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1180px] border-collapse text-left">
            <thead className="bg-[#e2ebfb] font-mono text-xs uppercase tracking-[0.22em] text-slate-700">
              <tr>
                <th className="px-5 py-4">Time</th>
                <th className="px-5 py-4">Gate</th>
                <th className="px-5 py-4">Method</th>
                <th className="px-5 py-4">Identifier</th>
                <th className="px-5 py-4">Result</th>
                <th className="px-5 py-4">Action</th>
                <th className="px-5 py-4">Device Source</th>
                <th className="px-5 py-4">IR Status</th>
                <th className="px-5 py-4">Error Message</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((log) => (
                <tr key={log.id} className="border-t border-line even:bg-[#eef4ff]">
                  <td className="px-5 py-4 font-mono text-sm">{formatDateTime(log.created_at)}</td>
                  <td className="px-5 py-4">GATE_01</td>
                  <td className="px-5 py-4 font-semibold text-primary">{log.method}</td>
                  <td className="px-5 py-4 font-mono text-primary">{log.identifier}</td>
                  <td className="px-5 py-4"><StatusBadge status={log.result} /></td>
                  <td className={log.action === 'DENY' ? 'px-5 py-4 text-danger' : 'px-5 py-4'}>{log.action}</td>
                  <td className="px-5 py-4 font-mono text-sm">{log.device_source}</td>
                  <td className="px-5 py-4"><StatusBadge status={log.ir_status} /></td>
                  <td className="px-5 py-4 text-slate-700">{log.error_message || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-4">
          <p className="text-slate-700">Showing {filteredItems.length ? 1 : 0} to {filteredItems.length} of {payload.total} entries</p>
          <div className="flex items-center gap-2">
            <button className="btn-secondary h-10 px-4" disabled={filters.page <= 1} onClick={() => updateFilter('page', filters.page - 1)}>Previous</button>
            {Array.from({ length: Math.min(payload.pages, 3) }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                className={page === filters.page ? 'btn-primary h-10 w-10 p-0' : 'btn-secondary h-10 w-10 p-0'}
                onClick={() => updateFilter('page', page)}
              >
                {page}
              </button>
            ))}
            <button className="btn-secondary h-10 px-4" disabled={filters.page >= payload.pages} onClick={() => updateFilter('page', filters.page + 1)}>Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}
