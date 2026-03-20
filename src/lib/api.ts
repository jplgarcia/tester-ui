/**
 * Cartesi v2 API — uses @cartesi/viem JSON-RPC (cartesi_listOutputs, etc.)
 * GraphQL is deprecated in v2; all queries go through the node's RPC endpoint.
 */
import type { AppConfig } from './config';
import { getCartesiClient } from './cartesi';
import type { Output } from '@cartesi/viem';

export type { Output };

// ─── Notices ─────────────────────────────────────────────────────────────────

export async function getNotices(cfg: AppConfig): Promise<Output[]> {
  if (!cfg.appAddress) throw new Error('App address not configured');
  const client = getCartesiClient(cfg);
  const result = await client.listOutputs({
    application: cfg.appAddress,
    outputType: 'Notice',
  });
  return result.data ?? [];
}

// ─── Vouchers (Voucher + DelegateCallVoucher) ─────────────────────────────────

export async function getVouchers(cfg: AppConfig): Promise<Output[]> {
  if (!cfg.appAddress) throw new Error('App address not configured');
  const client = getCartesiClient(cfg);
  const [v, dv] = await Promise.all([
    client.listOutputs({ application: cfg.appAddress, outputType: 'Voucher' }),
    client.listOutputs({ application: cfg.appAddress, outputType: 'DelegateCallVoucher' }),
  ]);
  return [...(v.data ?? []), ...(dv.data ?? [])].sort(
    (a, b) => Number(a.index - b.index),
  );
}

// ─── Output with proof (for voucher execution) ────────────────────────────────

export async function getOutput(cfg: AppConfig, index: bigint): Promise<Output> {
  if (!cfg.appAddress) throw new Error('App address not configured');
  const client = getCartesiClient(cfg);
  return client.getOutput({ application: cfg.appAddress, outputIndex: index });
}

// ─── Reports (for inspect page, consumed directly) ───────────────────────────
// Inspect uses the REST endpoint; this helper is kept for reference.
export async function sendInspect(
  cfg: AppConfig,
  jsonPayload: unknown,
): Promise<{ status: string; reports: { payload: string; decoded: string }[] }> {
  if (!cfg.appAddress) throw new Error('App address not configured');
  const nodeBase = cfg.nodeRpcUrl.replace(/\/rpc\/?$/, '');
  const hexPayload = '0x' + Buffer.from(JSON.stringify(jsonPayload)).toString('hex');
  const res = await fetch(`${nodeBase}/inspect/${cfg.appAddress}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payload: hexPayload }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return {
    ...data,
    reports: (data.reports ?? []).map((r: { payload: string }) => ({
      ...r,
      decoded: Buffer.from(r.payload.replace('0x', ''), 'hex').toString('utf-8'),
    })),
  };
}

