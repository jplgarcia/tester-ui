'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface Voucher {
  node: {
    index: number;
    input: { index: number };
    payload: string;
    proof: string | null;
  };
}

export default function Page() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [executingIndex, setExecutingIndex] = useState<number | null>(null);

  const loadVouchers = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await api.getVouchers();
      setVouchers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(loadVouchers, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleExecute = async (voucher: Voucher) => {
    setExecutingIndex(voucher.node.index);
    try {
      // TODO: Implement actual voucher execution via viem/wagmi
      setError('');
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate
      loadVouchers();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setExecutingIndex(null);
    }
  };

  const isProv = (voucher: Voucher) => !!voucher.node.proof;

  const decodePayload = (payload: string) => {
    try {
      return Buffer.from(payload.replace('0x', ''), 'hex').toString('utf-8');
    } catch {
      return payload;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Vouchers</h1>
        <div className="flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4"
            />
            <span>Auto-refresh</span>
          </label>
          <button
            onClick={loadVouchers}
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-4 rounded-md mb-4">{error}</div>}

      {vouchers.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No vouchers yet
        </div>
      ) : (
        <div className="space-y-4">
          {vouchers.map((voucher, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow p-6">
              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Voucher Index</p>
                  <p className="text-lg font-bold">{voucher.node.index}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Input Index</p>
                  <p className="text-lg font-bold">{voucher.node.input.index}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className={`text-lg font-bold ${isProv(voucher) ? 'text-green-600' : 'text-yellow-600'}`}>
                    {isProv(voucher) ? '✓ Proven' : '⏳ Pending'}
                  </p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Payload (Hex)</p>
                <code className="bg-gray-100 p-3 rounded-md block text-xs overflow-auto max-h-40 break-all">
                  {voucher.node.payload}
                </code>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Payload (Decoded)</p>
                <div className="bg-gray-100 p-3 rounded-md text-sm break-all max-h-40 overflow-auto">
                  {decodePayload(voucher.node.payload)}
                </div>
              </div>

              {isProv(voucher) && (
                <button
                  onClick={() => handleExecute(voucher)}
                  disabled={executingIndex === voucher.node.index}
                  className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {executingIndex === voucher.node.index ? 'Executing...' : 'Execute on L1'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
