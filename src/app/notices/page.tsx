'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface Notice {
  node: {
    index: number;
    input: { index: number };
    payload: string;
  };
}

export default function Page() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const loadNotices = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await api.getNotices();
      setNotices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(loadNotices, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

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
        <h1 className="text-3xl font-bold">Notices</h1>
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
            onClick={loadNotices}
            disabled={isLoading}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <div className="bg-red-100 text-red-700 p-4 rounded-md mb-4">{error}</div>}

      {notices.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No notices yet
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map((notice, idx) => (
            <div key={idx} className="bg-white rounded-lg shadow p-6">
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Notice Index</p>
                  <p className="text-lg font-bold">{notice.node.index}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Input Index</p>
                  <p className="text-lg font-bold">{notice.node.input.index}</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Payload (Hex)</p>
                <code className="bg-gray-100 p-3 rounded-md block text-xs overflow-auto max-h-40 break-all">
                  {notice.node.payload}
                </code>
              </div>
              <div className="mt-4">
                <p className="text-sm text-gray-600 mb-2">Payload (Decoded)</p>
                <div className="bg-gray-100 p-3 rounded-md text-sm break-all max-h-40 overflow-auto">
                  {decodePayload(notice.node.payload)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
