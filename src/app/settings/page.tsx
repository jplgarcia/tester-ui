'use client';

import { useState, useEffect } from 'react';
import ViewWrapper from '@/components/ViewWrapper';
import { useConfig } from '@/context/ConfigContext';
import { Settings, RotateCcw, Check } from 'lucide-react';
import type { AppConfig } from '@/lib/config';

const PRESETS = {
  local: {
    label: 'Local (cartesi run / anvil)',
    appAddress: '',
    l1RpcUrl:   'http://127.0.0.1:6751/anvil',
    nodeRpcUrl: 'http://127.0.0.1:6751/rpc',
    chainId:    31337,
  },
  sepolia: {
    label: 'Sepolia Testnet',
    appAddress: '',
    l1RpcUrl:   'https://rpc.sepolia.org',
    nodeRpcUrl: '',
    chainId:    11155111,
  },
};

const inputCls =
  'w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm';

export default function Page() {
  const { config, setConfig } = useConfig();
  const [form, setForm] = useState<AppConfig>(config);
  const [saved, setSaved] = useState(false);

  useEffect(() => { setForm(config); }, [config]);

  const save = () => {
    setConfig({ ...form, chainId: Number(form.chainId) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const applyPreset = (key: keyof typeof PRESETS) => {
    const p = PRESETS[key];
    setForm(prev => ({ ...prev, l1RpcUrl: p.l1RpcUrl, nodeRpcUrl: p.nodeRpcUrl, chainId: p.chainId }));
  };

  const field = (label: string, key: keyof AppConfig, placeholder: string, hint?: string) => (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
      {hint && <p className="text-xs text-slate-600 mb-2">{hint}</p>}
      <input
        type={key === 'chainId' ? 'number' : 'text'}
        value={form[key]}
        onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
        placeholder={placeholder}
        className={inputCls}
      />
    </div>
  );

  return (
    <ViewWrapper title="Settings" subtitle="Configure the node connection and app address">
      <div className="space-y-8 max-w-2xl">

        {/* Presets */}
        <div>
          <p className="text-sm font-medium text-slate-400 mb-3">Quick presets</p>
          <div className="flex flex-wrap gap-3">
            {Object.entries(PRESETS).map(([key, p]) => (
              <button
                key={key}
                onClick={() => applyPreset(key as keyof typeof PRESETS)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm rounded-lg transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Settings size={16} className="text-blue-400" />
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">Connection</h2>
          </div>

          {field('App Address', 'appAddress', '0x54aca56cc45b6d0270e8de274295a08939ff86d0',
            'The Cartesi application contract address on L1.')}
          {field('L1 RPC URL', 'l1RpcUrl', 'http://127.0.0.1:6751/anvil',
            'Ethereum / Anvil JSON-RPC endpoint. Used for deposits and advance inputs.')}
          {field('Cartesi Node RPC URL', 'nodeRpcUrl', 'http://127.0.0.1:6751/rpc',
            'Cartesi node JSON-RPC endpoint (/rpc). Used to query inputs, outputs, and reports.')}
          {field('Chain ID', 'chainId', '31337',
            '31337 = Anvil local devnet. 11155111 = Sepolia.')}
          {field('Epoch Length (blocks)', 'epochLength', '720',
            'Must match --epoch-length passed to cartesi run. Default is 720. Use 5 for fast voucher testing.')}
        </div>

        <div className="flex gap-3">
          <button
            onClick={save}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all"
          >
            {saved ? <Check size={16} /> : <Settings size={16} />}
            {saved ? 'Saved!' : 'Save Settings'}
          </button>
          <button
            onClick={() => setForm(config)}
            className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg transition-colors"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>

        {/* Active config display */}
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Active Configuration</p>
          <div className="space-y-3 font-mono text-xs">
            {(['appAddress', 'l1RpcUrl', 'nodeRpcUrl', 'chainId', 'epochLength'] as (keyof AppConfig)[]).map(k => (
              <div key={k} className="flex gap-3">
                <span className="text-slate-500 w-36 shrink-0">{k}</span>
                <span className="text-green-400 break-all">{String(config[k]) || '(not set)'}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ViewWrapper>
  );
}
