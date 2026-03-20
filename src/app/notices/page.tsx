'use client';

import { useState, useEffect, useCallback } from 'react';
import { getNotices } from '@/lib/api';
import type { Output } from '@/lib/api';
import { useConfig } from '@/context/ConfigContext';
import ViewWrapper from '@/components/ViewWrapper';
import { RefreshCw, FileText } from 'lucide-react';

function decodeHex(p: string) {
  try { return Buffer.from(p.replace('0x', ''), 'hex').toString('utf-8'); }
  catch { return p; }
}

export default function Page() {
  const { config } = useConfig();
  const [notices, setNotices]     = useState<Output[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true); setFetchError('');
    try { setNotices(await getNotices(config)); }
    catch (err) { setFetchError(err instanceof Error ? err.message : String(err)); }
    finally { setIsLoading(false); }
  }, [config]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  return (
    <ViewWrapper title="Notices" subtitle="Informational events emitted by the application">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
            <input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} className="w-4 h-4 accent-blue-500" />
            Auto-refresh (5s)
          </label>
          <button onClick={load} disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm rounded-lg transition-colors disabled:opacity-50">
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {fetchError && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{fetchError}</div>}

        {notices.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-600 space-y-3">
            <FileText size={40} />
            <p>No notices yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notices.map((n) => {
              const payload = n.decodedData?.payload ?? '';
              return (
                <div key={String(n.index)} className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                      <span className="text-xs text-slate-400">Notice</span>
                      <span className="ml-2 text-sm font-bold text-white">#{String(n.index)}</span>
                    </div>
                    <div className="px-3 py-1 bg-slate-700 border border-slate-600 rounded-lg">
                      <span className="text-xs text-slate-400">Input</span>
                      <span className="ml-2 text-sm font-bold text-white">#{String(n.inputIndex)}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Hex Payload</p>
                      <code className="block font-mono text-xs bg-slate-950 border border-slate-800 text-slate-400 p-3 rounded-lg overflow-auto max-h-24 break-all">{payload}</code>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Decoded</p>
                      <div className="font-mono text-xs bg-slate-950 border border-slate-800 text-green-400 p-3 rounded-lg max-h-24 overflow-auto break-all">{decodeHex(payload)}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ViewWrapper>
  );
}
