'use client';

import { useState } from 'react';
import ViewWrapper from '@/components/ViewWrapper';
import { useConfig } from '@/context/ConfigContext';
import { getL1Public, getL1Wallet, requestAccount, encodePayload, uint256hex, safeParseEther } from '@/lib/cartesi';
import { getInputsAdded } from '@cartesi/viem';
import { ArrowUpRight } from 'lucide-react';

type WType = 'eth' | 'erc20' | 'erc721' | '1155s' | '1155b' | 'mint';

const TYPES: { id: WType; label: string }[] = [
  { id: 'eth',   label: 'ETH' },
  { id: 'erc20', label: 'ERC-20' },
  { id: 'erc721',label: 'ERC-721' },
  { id: '1155s', label: 'ERC-1155 Single' },
  { id: '1155b', label: 'ERC-1155 Batch' },
  { id: 'mint',  label: 'Mint ERC-721' },
];

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 outline-none font-mono text-sm';

function buildPayload(type: WType, fields: Record<string, string>) {
  const f = fields;
  switch (type) {
    case 'eth':   return { cmd: 'eth_withdraw',   receiver: f.receiver, amount: uint256hex(safeParseEther(f.amount)) };
    case 'erc20': return { cmd: 'erc20_withdraw', token: f.token, receiver: f.receiver, amount: uint256hex(safeParseEther(f.amount)) };
    case 'erc721':return { cmd: 'erc721_withdraw', token: f.token, receiver: f.receiver, tokenId: uint256hex(BigInt(f.tokenId || '0')) };
    case '1155s': return { cmd: 'erc1155_withdraw_single', token: f.token, receiver: f.receiver, id: uint256hex(BigInt(f.tokenId || '0')), amount: uint256hex(BigInt(f.amount || '0')) };
    case '1155b': return { cmd: 'erc1155_withdraw_batch',  token: f.token, receiver: f.receiver,
        ids:     f.batchIds.split(',').map(s => uint256hex(BigInt(s.trim()))),
        amounts: f.batchAmts.split(',').map(s => uint256hex(BigInt(s.trim()))) };
    case 'mint':  return { cmd: 'mint_erc721', receiver: f.receiver, tokenId: uint256hex(BigInt(f.tokenId || '0')) };
  }
}

export default function Page() {
  const { config } = useConfig();
  const [type, setType]           = useState<WType>('eth');
  const [status, setStatus]       = useState('');
  const [statusType, setStatusType] = useState<'info'|'success'|'error'>('info');
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview]     = useState('');

  const [receiver, setReceiver] = useState('');
  const [token, setToken]       = useState('');
  const [amount, setAmount]     = useState('');
  const [tokenId, setTokenId]   = useState('');
  const [batchIds, setBatchIds]   = useState('1,2');
  const [batchAmts, setBatchAmts] = useState('5,10');

  const fields = { receiver, token, amount, tokenId, batchIds, batchAmts };

  const msg = (text: string, t: 'info'|'success'|'error' = 'info') => { setStatus(text); setStatusType(t); };

  const send = async () => {
    if (!config.appAddress) { msg('App address not set — go to Settings', 'error'); return; }
    setIsLoading(true); msg('Connecting wallet…', 'info');
    try {
      const payload = buildPayload(type, fields);
      if (!payload) throw new Error('Invalid form data');
      const hexPayload = encodePayload(payload);
      setPreview(JSON.stringify(payload, null, 2));
      const account = await requestAccount();
      const wc = getL1Wallet(config);
      const pc = getL1Public(config);
      const hash = await wc.addInput({
        chain: null,
        account,
        application: config.appAddress as `0x${string}`,
        payload: hexPayload,
      });
      const receipt = await pc.waitForTransactionReceipt({ hash });
      const [ev] = getInputsAdded(receipt);
      msg(`Sent — input #${ev?.index ?? '?'} (tx: ${hash.slice(0, 10)}…)`, 'success');
    } catch (e) {
      msg(e instanceof Error ? e.message : String(e), 'error');
    } finally { setIsLoading(false); }
  };

  return (
    <ViewWrapper title="Withdrawals" subtitle="Send withdrawal commands to the Cartesi application via advance inputs">
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
          {TYPES.map(t => (
            <button key={t.id} onClick={() => setType(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                type === t.id ? 'bg-purple-600 text-white' : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >{t.label}</button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-5">
            {(type !== 'mint') && (type !== 'eth') && (
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token Contract Address</label>
                <input type="text" value={token} onChange={e => setToken(e.target.value)} placeholder="0x..." className={inputCls} />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-2">Receiver Address</label>
              <input type="text" value={receiver} onChange={e => setReceiver(e.target.value)} placeholder="0x..." className={inputCls} />
            </div>
            {(type === 'eth' || type === 'erc20') && (
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount (ETH / tokens, 18 dec)</label>
                <input type="number" step="0.001" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.1" className={inputCls} />
              </div>
            )}
            {(type === 'erc721' || type === 'mint') && (
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token ID</label>
                <input type="number" value={tokenId} onChange={e => setTokenId(e.target.value)} placeholder="1" className={inputCls} />
              </div>
            )}
            {type === '1155s' && (<>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token ID</label>
                <input type="number" value={tokenId} onChange={e => setTokenId(e.target.value)} placeholder="1" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount</label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="25" className={inputCls} />
              </div>
            </>)}
            {type === '1155b' && (<>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token IDs (comma-separated)</label>
                <input type="text" value={batchIds} onChange={e => setBatchIds(e.target.value)} placeholder="1,2" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amounts (comma-separated)</label>
                <input type="text" value={batchAmts} onChange={e => setBatchAmts(e.target.value)} placeholder="5,10" className={inputCls} />
              </div>
            </>)}

            <button onClick={send} disabled={isLoading}
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all"
            >
              {isLoading ? (status || 'Sending…') : 'Send Withdrawal Command'}
            </button>

            {!isLoading && status && (
              <div className={`p-3 rounded-lg text-sm font-medium ${
                statusType === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                : statusType === 'error'  ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                : 'bg-purple-500/10 border border-purple-500/20 text-purple-400'
              }`}>{status}</div>
            )}
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
              <div className="flex items-center gap-2 mb-3">
                <ArrowUpRight size={16} className="text-purple-400" />
                <h3 className="text-sm font-semibold text-white">Process</h3>
              </div>
              <ol className="space-y-2 text-sm text-slate-400">
                <li className="flex gap-2"><span className="text-purple-400 font-bold">1.</span>Sends JSON command as hex advance input on L1</li>
                <li className="flex gap-2"><span className="text-purple-400 font-bold">2.</span>DApp processes and emits a voucher on L2</li>
                <li className="flex gap-2"><span className="text-purple-400 font-bold">3.</span>Epoch seals and proof becomes available</li>
                <li className="flex gap-2"><span className="text-purple-400 font-bold">4.</span>Execute voucher on L1 via the Vouchers page</li>
              </ol>
            </div>
            {preview && (
              <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Last Payload Sent</p>
                <pre className="text-xs text-green-400 font-mono overflow-auto max-h-40">{preview}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </ViewWrapper>
  );
}
