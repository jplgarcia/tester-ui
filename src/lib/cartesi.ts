import {
  createPublicClient,
  createWalletClient,
  http,
  custom,
  defineChain,
  parseAbi,
  parseEther,
} from 'viem';
import {
  walletActionsL1,
  publicActionsL1,
  createCartesiPublicClient,
} from '@cartesi/viem';
import type { AppConfig } from './config';

// ─── ABIs for token approvals ─────────────────────────────────────────────────
export const ERC20_ABI   = parseAbi(['function approve(address,uint256) returns(bool)']);
export const ERC721_ABI  = parseAbi(['function approve(address,uint256)']);
export const ERC1155_ABI = parseAbi(['function setApprovalForAll(address,bool)']);

// ─── Portal addresses (Cartesi v2.0) ─────────────────────────────────────────
export const PORTALS = {
  ETH:            '0xA632c5c05812c6a6149B7af5C56117d1D2603828' as `0x${string}`,
  ERC20:          '0xACA6586A0Cf05bD831f2501E7B4aea550dA6562D' as `0x${string}`,
  ERC721:         '0x9E8851dadb2b77103928518846c4678d48b5e371' as `0x${string}`,
  ERC1155_SINGLE: '0x18558398Dd1a8cE20956287a4Da7B76aE7A96662' as `0x${string}`,
  ERC1155_BATCH:  '0xe246Abb974B307490d9C6932F48EbE79de72338A' as `0x${string}`,
};

// ─── Chain factory ────────────────────────────────────────────────────────────
export function makeChain(chainId: number) {
  return defineChain({
    id: chainId,
    name: chainId === 31337 ? 'Anvil Localhost' : `Chain ${chainId}`,
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: { default: { http: [] }, public: { http: [] } },
  });
}

// ─── Client factories ─────────────────────────────────────────────────────────
export function getL1Public(cfg: AppConfig) {
  return createPublicClient({
    chain: makeChain(cfg.chainId),
    transport: http(cfg.l1RpcUrl),
  }).extend(publicActionsL1());
}

export function getL1Wallet(cfg: AppConfig) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const eth = typeof window !== 'undefined' && (window as any).ethereum;
  if (!eth) throw new Error('No wallet detected. Please install MetaMask.');
  return createWalletClient({
    chain: makeChain(cfg.chainId),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    transport: custom(eth as any),
  }).extend(walletActionsL1());
}

export function getCartesiClient(cfg: AppConfig) {
  return createCartesiPublicClient({ transport: http(cfg.nodeRpcUrl) });
}

// ─── Wallet helpers ───────────────────────────────────────────────────────────
export async function requestAccount(): Promise<`0x${string}`> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const eth = typeof window !== 'undefined' && (window as any).ethereum;
  if (!eth) throw new Error('No wallet detected.');
  const accounts = await eth.request({ method: 'eth_requestAccounts' });
  return accounts[0] as `0x${string}`;
}

// ─── Encoding utils ───────────────────────────────────────────────────────────

/** Encode a JS bigint/number as a 0x-prefixed 32-byte uint256 hex string */
export function uint256hex(v: bigint | number): string {
  return '0x' + BigInt(v).toString(16).padStart(64, '0');
}

/** Hex-encode a JSON object to use as an advance/inspect payload */
export function encodePayload(obj: unknown): `0x${string}` {
  return `0x${Buffer.from(JSON.stringify(obj)).toString('hex')}` as `0x${string}`;
}

/** Parse ETH amount string to wei bigint (or 0n on error) */
export function safeParseEther(val: string): bigint {
  try { return parseEther(val); } catch { return 0n; }
}

/**
 * Mine `n` blocks on the local Anvil devnet via anvil_mine.
 * Only works on local devnets (ignored on public RPCs with a warning).
 */
export async function mineBlocks(cfg: AppConfig, n: number): Promise<void> {
  const res = await fetch(cfg.l1RpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0', id: 1,
      method: 'anvil_mine',
      params: ['0x' + n.toString(16), '0x1'],
    }),
  });
  if (!res.ok) throw new Error(`anvil_mine failed: HTTP ${res.status}`);
  const data = await res.json();
  if (data.error) throw new Error(`anvil_mine: ${data.error.message}`);
}

/**
 * Poll the Cartesi node until outputHashesSiblings is populated for the given
 * output index. Throws if the timeout (ms) is exceeded.
 */
export async function waitForOutputProof(
  cfg: AppConfig,
  outputIndex: bigint,
  timeoutMs = 120_000,
): Promise<import('@cartesi/viem').Output> {
  const client = getCartesiClient(cfg);
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const output = await client.getOutput({ application: cfg.appAddress, outputIndex });
    if (output?.outputHashesSiblings !== null) return output;
    await new Promise(r => setTimeout(r, 2000));
  }
  throw new Error(`Proof for output ${outputIndex} not available after ${timeoutMs / 1000}s`);
}
