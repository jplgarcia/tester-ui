'use client';

import { useState } from 'react';
import { useConfig } from '@/context/ConfigContext';
import ViewWrapper from '@/components/ViewWrapper';
import { Search, Copy, Play, ChevronDown } from 'lucide-react';

const TEMPLATES = [
  { label: 'echo',             value: { cmd: 'echo' } },
  { label: 'generate_reports', value: { cmd: 'generate_reports', size: 100, count: 3 } },
];

const textareaCls = 'w-full bg-slate-950 border border-slate-800 rounded-lg py-3 pl-9 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-xs';

export default function Page() {
  const { config } = useConfig();
  const [json, setJson]           = useState(JSON.stringify(TEMPLATES[0].value, null, 2));
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse]   = useState<unknown>(null);
  const [fetchError, setFetchError] = useState('');
  const [copied, setCopied]       = useState(false);

  const copy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const loadTemplate = (idx: number) => {
    setJson(JSON.stringify(TEMPLATES[idx].value, null, 2));
    setResponse(null); setFetchError('');
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.appAddress) { setFetchError('App address not set — go to Settings'); return; }
    setIsLoading(true); setFetchError(''); setResponse(null);
    try {
      const obj = JSON.parse(json);
      const hexPayload = '0x' + Buffer.from(JSON.stringify(obj)).toString('hex');
      const nodeBase = config.nodeRpcUrl.replace('/rpc', '');
      const url = `${nodeBase}/inspect/${config.appAddress}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload: hexPayload }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      // decode report payloads
      if (data.reports) {
        data.reports = data.reports.map((r: { payload: string }) => ({
          ...r,
          decoded: Buffer.from(r.payload.replace('0x', ''), 'hex').toString('utf-8'),
        }));
      }
      setResponse(data);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : String(err));
    } finally { setIsLoading(false); }
  };

  return (
    <ViewWrapper title="Inspect State" subtitle="Read-only queries to the DApp state machine — no gas, no wallet required">
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={send} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Load Template</label>
            <div className="relative">
              <ChevronDown className="absolute right-3 top-3 text-slate-500 pointer-events-none" size={16} />
              <select
                onChange={e => loadTemplate(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none appearance-none text-sm pr-8"
              >
                {TEMPLATES.map((t, i) => (
                  <option key={t.label} value={i}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Payload (JSON — auto hex-encoded)</label>
            <div className="relative">
              <Search className="absolute left-3 top-3.5 text-slate-500" size={16} />
              <textarea
                value={json}
                onChange={e => setJson(e.target.value)}
                rows={8}
                className={textareaCls}
              />
            </div>
          </div>

          <button type="submit" disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all"
          >
            <Play size={16} />{isLoading ? 'Sending…' : 'Send Inspect'}
          </button>
        </form>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">Response</p>
            {!!response && (
              <button onClick={() => copy(JSON.stringify(response, null, 2))}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors">
                <Copy size={12} />{copied ? 'Copied!' : 'Copy'}
              </button>
            )}
          </div>
          {fetchError && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{fetchError}</div>}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono text-sm text-slate-400 min-h-48">
            {!!response ? (
              <pre className="overflow-auto text-xs text-green-400 whitespace-pre-wrap break-all">{JSON.stringify(response, null, 2)}</pre>
            ) : (
              <span className="text-slate-600">{'// Reports will appear here…'}</span>
            )}
          </div>
        </div>
      </div>
    </ViewWrapper>
  );
}
