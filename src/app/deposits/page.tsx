'use client';

import { useState } from 'react';
import ViewWrapper from '@/components/ViewWrapper';
import { useConfig } from '@/context/ConfigContext';
import {
  getL1Public, getL1Wallet, requestAccount,
  safeParseEther, uint256hex,
  ERC20_ABI, ERC721_ABI, ERC1155_ABI, PORTALS,
} from '@/lib/cartesi';
import { getInputsAdded } from '@cartesi/viem';
import { ArrowDownLeft } from 'lucide-react';

type Tab = 'eth' | 'erc20' | 'erc721' | '1155s' | '1155b';

const tabs: { id: Tab; label: string }[] = [
  { id: 'eth',    label: 'ETH' },
  { id: 'erc20',  label: 'ERC-20' },
  { id: 'erc721', label: 'ERC-721' },
  { id: '1155s',  label: 'ERC-1155 Single' },
  { id: '1155b',  label: 'ERC-1155 Batch' },
];

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm';

export default function Page() {
  const { config } = useConfig();
  const [tab, setTab]           = useState<Tab>('eth');
  const [status, setStatus]     = useState('');
  const [statusType, setStatusType] = useState<'info' | 'success' | 'error'>('info');
  const [isLoading, setIsLoading] = useState(false);

  // form fields
  const [ethAmt, setEthAmt]       = useState('');
  const [token, setToken]         = useState('');
  const [amount, setAmount]       = useState('');
  const [tokenId, setTokenId]     = useState('');
  const [batchIds, setBatchIds]   = useState('1,2,3');
  const [batchAmts, setBatchAmts] = useState('10,20,30');

  const msg = (text: string, type: 'info' | 'success' | 'error' = 'info') => {
    setStatus(text); setStatusType(type);
  };

  const run = async (fn: () => Promise<string>) => {
    if (!config.appAddress) { msg('App address not set \u2014 go to Settings', 'error'); return; }
    setIsLoading(true); msg('Connecting wallet\u2026', 'info');
    try {
      const result = await fn();
      msg(result, 'success');
    } catch (e) {
      msg(e instanceof Error ? e.message : String(e), 'error');
    } finally { setIsLoading(false); }
  };

  const depositETH = () => run(async () => {
    const wei = safeParseEther(ethAmt);
    if (!wei) throw new Error('Invalid ETH amount');
    const account = await requestAccount();
    const wc = getL1Wallet(config);
    const pc = getL1Public(config);
    const hash = await wc.depositEther({
      chain: null,
      account,
      application: config.appAddress as `0x${string}`,
      execLayerData: '0x',
      value: wei,
    });
    const receipt = await pc.waitForTransactionReceipt({ hash });
    const [ev] = getInputsAdded(receipt);
    return `Deposited \u2014 input #${ev?.index ?? '?'} (tx: ${hash.slice(0, 10)}\u2026)`;
  });

  const depositERC20 = () => run(async () => {
    const amt = safeParseEther(amount);
    if (!amt) throw new Error('Invalid amount');
    if (!token) throw new Error('Token address required');
    const account = await requestAccount();
    const wc = getL1Wallet(config);
    const pc = getL1Public(config);
    msg('Approving ERC-20\u2026', 'info');
    const ah = await wc.writeContract({
      chain: null,
      account, address: token as `0x${string}`,
      abi: ERC20_ABI, functionName: 'approve', args: [PORTALS.ERC20, amt],
    });
    await pc.waitForTransactionReceipt({ hash: ah });
    msg('Depositing…', 'info');
    const hash = await wc.depositERC20Tokens({
      chain: null,
      account, application: config.appAddress as `0x${string}`,
      token: token as `0x${string}`, amount: amt, execLayerData: '0x',
    });
    const receipt = await pc.waitForTransactionReceipt({ hash });
    const [ev] = getInputsAdded(receipt);
    return `ERC-20 deposited \u2014 input #${ev?.index ?? '?'}`;
  });

  const depositERC721 = () => run(async () => {
    if (!token) throw new Error('Token address required');
    if (!tokenId) throw new Error('Token ID required');
    const id = BigInt(tokenId);
    const account = await requestAccount();
    const wc = getL1Wallet(config);
    const pc = getL1Public(config);
    msg('Approving ERC-721\u2026', 'info');
    const ah = await wc.writeContract({
      chain: null,
      account, address: token as `0x${string}`,
      abi: ERC721_ABI, functionName: 'approve', args: [PORTALS.ERC721, id],
    });
    await pc.waitForTransactionReceipt({ hash: ah });
    msg('Depositing…', 'info');
    const hash = await wc.depositERC721Token({
      chain: null,
      account, application: config.appAddress as `0x${string}`,
      token: token as `0x${string}`, tokenId: id,
      baseLayerData: '0x', execLayerData: '0x',
    });
    const receipt = await pc.waitForTransactionReceipt({ hash });
    const [ev] = getInputsAdded(receipt);
    return `ERC-721 deposited \u2014 input #${ev?.index ?? '?'}`;
  });

  const deposit1155Single = () => run(async () => {
    if (!token) throw new Error('Token address required');
    if (!tokenId || !amount) throw new Error('ID and amount required');
    const id = BigInt(tokenId);
    const amt = BigInt(amount);
    const account = await requestAccount();
    const wc = getL1Wallet(config);
    const pc = getL1Public(config);
    msg('Approving ERC-1155\u2026', 'info');
    const ah = await wc.writeContract({
      chain: null,
      account, address: token as `0x${string}`,
      abi: ERC1155_ABI, functionName: 'setApprovalForAll',
      args: [PORTALS.ERC1155_SINGLE, true],
    });
    await pc.waitForTransactionReceipt({ hash: ah });
    msg('Depositing…', 'info');
    const hash = await wc.depositSingleERC1155Token({
      chain: null,
      account, application: config.appAddress as `0x${string}`,
      token: token as `0x${string}`, tokenId: id, value: amt,
      baseLayerData: '0x', execLayerData: '0x',
    });
    const receipt = await pc.waitForTransactionReceipt({ hash });
    const [ev] = getInputsAdded(receipt);
    return `ERC-1155 single deposited \u2014 input #${ev?.index ?? '?'}`;
  });

  const deposit1155Batch = () => run(async () => {
    if (!token) throw new Error('Token address required');
    const ids  = batchIds.split(',').map(s => BigInt(s.trim()));
    const amts = batchAmts.split(',').map(s => BigInt(s.trim()));
    if (ids.length !== amts.length) throw new Error('ids and amounts must have same length');
    const account = await requestAccount();
    const wc = getL1Wallet(config);
    const pc = getL1Public(config);
    msg('Approving ERC-1155 batch\u2026', 'info');
    const ah = await wc.writeContract({
      chain: null,
      account, address: token as `0x${string}`,
      abi: ERC1155_ABI, functionName: 'setApprovalForAll',
      args: [PORTALS.ERC1155_BATCH, true],
    });
    await pc.waitForTransactionReceipt({ hash: ah });
    msg('Depositing batch…', 'info');
    const hash = await wc.depositBatchERC1155Token({
      chain: null,
      account, application: config.appAddress as `0x${string}`,
      token: token as `0x${string}`, tokenIds: ids, values: amts,
      baseLayerData: '0x', execLayerData: '0x',
    });
    const receipt = await pc.waitForTransactionReceipt({ hash });
    const [ev] = getInputsAdded(receipt);
    return `ERC-1155 batch deposited \u2014 input #${ev?.index ?? '?'}`;
  });

  const HANDLERS: Record<Tab, () => void> = {
    eth: depositETH, erc20: depositERC20, erc721: depositERC721,
    '1155s': deposit1155Single, '1155b': deposit1155Batch,
  };

  return (
    <ViewWrapper title="Deposits" subtitle="Send assets from L1 into the Cartesi application via portal contracts">
      <div className="space-y-6">
        {/* Tab bar */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800/60 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >{t.label}</button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-5">
            {tab === 'eth' && (
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount (ETH)</label>
                <input type="number" step="0.001" value={ethAmt} onChange={e => setEthAmt(e.target.value)} placeholder="0.5" className={inputCls} />
              </div>
            )}
            {tab === 'erc20' && (<>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token Address</label>
                <input type="text" value={token} onChange={e => setToken(e.target.value)} placeholder="0x..." className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount (18 dec, e.g. 100 = 100 tokens)</label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="100" className={inputCls} />
              </div>
            </>)}
            {tab === 'erc721' && (<>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token Address</label>
                <input type="text" value={token} onChange={e => setToken(e.target.value)} placeholder="0x..." className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token ID</label>
                <input type="number" value={tokenId} onChange={e => setTokenId(e.target.value)} placeholder="1" className={inputCls} />
              </div>
            </>)}
            {tab === '1155s' && (<>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token Address</label>
                <input type="text" value={token} onChange={e => setToken(e.target.value)} placeholder="0x..." className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token ID</label>
                <input type="number" value={tokenId} onChange={e => setTokenId(e.target.value)} placeholder="1" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amount</label>
                <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="50" className={inputCls} />
              </div>
            </>)}
            {tab === '1155b' && (<>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token Address</label>
                <input type="text" value={token} onChange={e => setToken(e.target.value)} placeholder="0x..." className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Token IDs (comma-separated)</label>
                <input type="text" value={batchIds} onChange={e => setBatchIds(e.target.value)} placeholder="1,2,3" className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Amounts (comma-separated)</label>
                <input type="text" value={batchAmts} onChange={e => setBatchAmts(e.target.value)} placeholder="10,20,30" className={inputCls} />
              </div>
            </>)}

            <button onClick={HANDLERS[tab]} disabled={isLoading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition-all"
            >
              {isLoading ? (status || 'Working\u2026') : `Deposit via ${tabs.find(t => t.id === tab)?.label} Portal`}
            </button>

            {!isLoading && status && (
              <div className={`p-3 rounded-lg text-sm font-medium ${
                statusType === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                : statusType === 'error'  ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                : 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
              }`}>{status}</div>
            )}
          </div>

          {/* Info panel */}
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
              <div className="flex items-center gap-2 mb-3">
                <ArrowDownLeft size={16} className="text-blue-400" />
                <h3 className="text-sm font-semibold text-white">Portal Addresses (v2.0)</h3>
              </div>
              <div className="space-y-1.5 font-mono text-xs text-slate-400">
                <p><span className="text-slate-500 mr-2">ETH:</span>{PORTALS.ETH.slice(0, 22)}\u2026</p>
                <p><span className="text-slate-500 mr-2">ERC-20:</span>{PORTALS.ERC20.slice(0, 22)}\u2026</p>
                <p><span className="text-slate-500 mr-2">ERC-721:</span>{PORTALS.ERC721.slice(0, 22)}\u2026</p>
                <p><span className="text-slate-500 mr-2">1155-S:</span>{PORTALS.ERC1155_SINGLE.slice(0, 22)}\u2026</p>
                <p><span className="text-slate-500 mr-2">1155-B:</span>{PORTALS.ERC1155_BATCH.slice(0, 22)}\u2026</p>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700">
              <h3 className="text-sm font-semibold text-white mb-3">How It Works</h3>
              <ol className="space-y-2 text-sm text-slate-400">
                <li className="flex gap-2"><span className="text-blue-400 font-bold">1.</span>Wallet approves the portal (ERC-20/721/1155)</li>
                <li className="flex gap-2"><span className="text-blue-400 font-bold">2.</span>Portal forwards assets + creates an input on L2</li>
                <li className="flex gap-2"><span className="text-blue-400 font-bold">3.</span>DApp receives and processes the deposit</li>
              </ol>
            </div>
            <div className="p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
              <p className="text-xs text-yellow-400">
                Wallet must be on chain <strong>{config.chainId}</strong>. App: <span className="font-mono">{config.appAddress || '(not set)'}</span>.{' '}
                <a href="/settings" className="underline">Change in Settings.</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </ViewWrapper>
  );
}
