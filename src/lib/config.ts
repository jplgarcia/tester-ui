export interface AppConfig {
  appAddress: string;
  l1RpcUrl: string;
  nodeRpcUrl: string;
  chainId: number;
  epochLength: number;
}

const ENV_DEFAULTS: AppConfig = {
  appAddress:  process.env.NEXT_PUBLIC_APP_ADDRESS  || '',
  l1RpcUrl:    process.env.NEXT_PUBLIC_L1_RPC_URL   || 'http://127.0.0.1:6751/anvil',
  nodeRpcUrl:  process.env.NEXT_PUBLIC_NODE_RPC_URL || 'http://127.0.0.1:6751/rpc',
  chainId:     31337,
  epochLength: 720,
};

const KEY = 'cartesi_tester_config';

export function loadConfig(): AppConfig {
  if (typeof window === 'undefined') return ENV_DEFAULTS;
  try {
    const s = localStorage.getItem(KEY);
    if (s) return { ...ENV_DEFAULTS, ...JSON.parse(s) };
  } catch {}
  return ENV_DEFAULTS;
}

export function saveConfig(c: AppConfig): void {
  localStorage.setItem(KEY, JSON.stringify(c));
}

export const defaultConfig = ENV_DEFAULTS;
