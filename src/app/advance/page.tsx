'use client';

import { useState } from 'react';
import ViewWrapper from '@/components/ViewWrapper';
import { useConfig } from '@/context/ConfigContext';
import { getL1Public, getL1Wallet, requestAccount, encodePayload } from '@/lib/cartesi';
import { getInputsAdded } from '@cartesi/viem';
import { Zap, Copy, Play, ChevronDown } from 'lucide-react';

const TEMPLATES = [
  { label: 'generate_notices',        value: { cmd: 'generate_notices', size: 100, count: 3 } },
  { label: 'set_mint_contract',       value: { cmd: 'set_mint_contract', address: '0x' } },
  { label: 'eth_withdraw',            value: { cmd: 'eth_withdraw', receiver: '0x', amount: '0x' + '0'.repeat(63) + '1' } },
  { label: 'erc20_withdraw',          value: { cmd: 'erc20_withdraw', token: '0x', receiver: '0x', amount: '0x' + '0'.repeat(63) + '1' } },
  { label: 'erc721_withdraw',         value: { cmd: 'erc721_withdraw', token: '0x', receiver: '0x', tokenId: '0x' + '0'.repeat(63) + '1' } },
  { label: 'erc1155_withdraw_single', value: { cmd: 'erc1155_withdraw_single', token: '0x', receiver: '0x', id: '0x' + '0'.repeat(63) + '1', amount: '0x' + '0'.repeat(63) + '1' } },
  { label: 'erc1155_withdraw_batch',  value: { cmd: 'erc1155_withdraw_batch', token: '0x', receiver: '0x', ids: ['0x' + '0'.repeat(63) + '1', '0x' + '0'.repeat(63) + '2'], amounts: ['0x' + '0'.repeat(63) + '5', '0x' + '0'.repeat(62) + '10'] } },
  { label: 'mint_erc721',             value: { cmd: 'mint_erc721', receiver: '0x', tokenId: '0x' + '0'.repeat(62) + '64' } },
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
      const payload = encodePayload(obj);
      const account = await requestAccount();
      const wc = getL1Wallet(config);
      const pc = getL1Public(config);
      const hash = await wc.addInput({
        chain: null, account, application: config.appAddress as `0x${string}`, payload,
      });
      const receipt = await pc.waitForTransactionReceipt({ hash });
      const [ev] = getInputsAdded(receipt);
      setResponse({ inputIndex: ev?.index?.toString() ?? '?', hash, payload });
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : String(err));
    } finally { setIsLoading(false); }
  };

  return (
    <ViewWrapper title="Advance Input" subtitle="Send state-changing inputs to the DApp — dispatched via addInput on L1">
      <div className="grid lg:grid-cols-2 gap-6">
        <form onSubmit={send} className="space-y-4">
          {/* Template picker */}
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

          {/* JSON textarea */}
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">Payload (JSON — auto hex-encoded on send)</label>
            <div className="relative">
              <Zap className="absolute left-3 top-3.5 text-slate-500" size={16} />
              <textarea
                value={json}
                onChange={e => setJson(e.target.value)}
                rows={10}
                className={textareaCls}
              />
            </div>
          </div>

          <button type="submit" disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all"
          >
            <Play size={16} />{isLoading ? 'Sending…' : 'Send via addInput'}
          </button>
        </form>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">Result</p>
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
              <span className="text-slate-600">{'// Input index and tx hash will appear here…'}</span>
            )}
          </div>
          <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 text-xs text-slate-400 space-y-1">
            <p className="font-semibold text-slate-300">Note</p>
            <p>Amounts must be 32-byte hex (e.g. <span className="font-mono text-green-400">{"0x" + "0".repeat(63) + "1"}</span> = 1 wei). Use the withdrawal commands after first depositing via the Deposits page.</p>
          </div>
        </div>
      </div>
    </ViewWrapper>
  );
}
