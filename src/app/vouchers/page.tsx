'use client';

import { useState, useEffect, useCallback } from 'react';
import { getVouchers } from '@/lib/api';
import type { Output } from '@/lib/api';
import { useConfig } from '@/context/ConfigContext';
import { getL1Public, getL1Wallet, requestAccount, mineBlocks, waitForOutputProof } from '@/lib/cartesi';
import ViewWrapper from '@/components/ViewWrapper';
import { RefreshCw, CheckCircle, Clock, ExternalLink, Pickaxe } from 'lucide-react';

function decodeHex(p: string) {
  try { return Buffer.from(p.replace('0x', ''), 'hex').toString('utf-8'); }
  catch { return p; }
}

export default function Page() {
  const { config } = useConfig();
  const [vouchers, setVouchers]   = useState<Output[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [executing, setExecuting] = useState<bigint | null>(null);
  const [execMsg, setExecMsg]     = useState<Record<string, string>>({});
  const [mining, setMining]       = useState(false);
  const [mineMsg, setMineMsg]     = useState('');

  const load = useCallback(async () => {
    setIsLoading(true); setFetchError('');
    try { setVouchers(await getVouchers(config)); }
    catch (err) { setFetchError(err instanceof Error ? err.message : String(err)); }
    finally { setIsLoading(false); }
  }, [config]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  const mineEpoch = async () => {
    setMining(true); setMineMsg('');
    try {
      const n = (config.epochLength ?? 720) + 1;
      setMineMsg(`Mining ${n} blocks…`);
      await mineBlocks(config, n);
      setMineMsg(`Mined ${n} blocks. Waiting for node to commit epoch root (up to 2 min)…`);
      // Refresh until at least one voucher has a proof, then reload all
      if (vouchers.length > 0) {
        await waitForOutputProof(config, vouchers[0].index, 120_000);
      } else {
        await new Promise(r => setTimeout(r, 5000));
      }
      setMineMsg('Epoch committed — proofs ready.');
      load();
    } catch (e) {
      setMineMsg(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setMining(false);
    }
  };

  const execute = async (v: Output) => {
    const key = String(v.index);
    setExecuting(v.index);
    setExecMsg(prev => ({ ...prev, [key]: 'Fetching proof…' }));
    try {
      const output = await waitForOutputProof(config, v.index, 10_000);
      setExecMsg(prev => ({ ...prev, [key]: 'Confirm in wallet…' }));
      const account = await requestAccount();
      const wc = getL1Wallet(config);
      const pc = getL1Public(config);
      const hash = await wc.executeOutput({
        chain: null,
        account,
        application: config.appAddress as `0x${string}`,
        output,
      });
      await pc.waitForTransactionReceipt({ hash });
      setExecMsg(prev => ({ ...prev, [key]: `Executed! tx: ${hash.slice(0, 10)}…` }));
      load();
    } catch (e) {
      setExecMsg(prev => ({ ...prev, [key]: `Error: ${e instanceof Error ? e.message : String(e)}` }));
    } finally {
      setExecuting(null);
    }
  };

  return (
    <ViewWrapper title="Vouchers" subtitle="Validate and execute vouchers on L1">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer">
            <input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} className="w-4 h-4 accent-blue-500" />
            Auto-refresh (5s)
          </label>
          <div className="flex gap-2">
            <button onClick={mineEpoch} disabled={mining || isLoading}
              title={`Mine ${(config.epochLength ?? 720) + 1} blocks then wait for epoch root`}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600/20 hover:bg-yellow-600/30 border border-yellow-600/30 text-yellow-300 text-sm rounded-lg transition-colors disabled:opacity-50">
              <Pickaxe size={14} className={mining ? 'animate-pulse' : ''} />
              {mining ? 'Mining…' : 'Mine Epoch'}
            </button>
            <button onClick={load} disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm rounded-lg transition-colors disabled:opacity-50">
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>

        {fetchError && <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{fetchError}</div>}
        {mineMsg && (
          <div className={`p-3 rounded-lg text-xs font-mono border ${
            mineMsg.startsWith('Error') ? 'bg-red-500/10 border-red-500/20 text-red-400'
            : mineMsg.includes('ready') ? 'bg-green-500/10 border-green-500/20 text-green-400'
            : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300'
          }`}>{mineMsg}</div>
        )}

        {vouchers.length === 0 && !isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-600 space-y-3">
            <CheckCircle size={40} />
            <p>No vouchers yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {vouchers.map((v) => {
              const proven = !!v.outputHashesSiblings;
              const payload = v.decodedData?.payload ?? '';
              const dest = (v.decodedData as { destination?: string })?.destination ?? '';
              const key = String(v.index);
              const isExec = executing === v.index;
              const msg = execMsg[key];
              return (
                <div key={key} className="bg-slate-800/50 border border-slate-700 rounded-xl p-5">
                  <div className="flex flex-wrap items-center gap-3 mb-4">
                    <div className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-lg">
                      <span className="text-xs text-slate-400">{v.decodedData?.type ?? 'Voucher'}</span>
                      <span className="ml-2 text-sm font-bold text-white">#{key}</span>
                    </div>
                    <div className="px-3 py-1 bg-slate-700 border border-slate-600 rounded-lg">
                      <span className="text-xs text-slate-400">Input</span>
                      <span className="ml-2 text-sm font-bold text-white">#{String(v.inputIndex)}</span>
                    </div>
                    <div className={`ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                      proven ? 'bg-green-500/10 border-green-500/20 text-green-400'
                             : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'
                    }`}>
                      {proven ? <CheckCircle size={12} /> : <Clock size={12} />}
                      {proven ? 'Proven' : 'Pending epoch'}
                    </div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {dest && (
                      <div>
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Destination</p>
                        <code className="block font-mono text-xs bg-slate-950 border border-slate-800 text-blue-400 p-2 rounded-lg break-all">{dest}</code>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Payload (hex)</p>
                      <code className="block font-mono text-xs bg-slate-950 border border-slate-800 text-slate-400 p-3 rounded-lg overflow-auto max-h-24 break-all">{payload}</code>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Decoded</p>
                      <div className="font-mono text-xs bg-slate-950 border border-slate-800 text-green-400 p-3 rounded-lg max-h-24 overflow-auto break-all">{decodeHex(payload)}</div>
                    </div>
                  </div>

                  {msg && (
                    <div className={`mb-3 p-2 rounded-lg text-xs font-mono ${
                      msg.startsWith('Error') ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                                              : 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                    }`}>{msg}</div>
                  )}

                  {proven && (
                    <button onClick={() => execute(v)} disabled={isExec}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all text-sm">
                      <ExternalLink size={14} />
                      {isExec ? 'Executing…' : 'Execute on L1'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </ViewWrapper>
  );
}
