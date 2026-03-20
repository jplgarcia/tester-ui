'use client';

import { useState } from 'react';
import { api } from '@/lib/api';

export default function Page() {
  const [payload, setPayload] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [error, setError] = useState('');

  const handleSendAdvance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payload.trim()) {
      setError('Please enter a payload');
      return;
    }

    setIsLoading(true);
    setError('');
    setResponse(null);

    try {
      const result = await api.sendAdvance(payload);
      setResponse(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Advance Input</h1>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Request Form */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Send Advance</h2>
          <form onSubmit={handleSendAdvance} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Payload (Hex)</label>
              <textarea
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                placeholder="0x..."
                rows={6}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {isLoading ? 'Sending...' : 'Send Advance'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const samplePayload = '0x' + Buffer.from('{"cmd":"echo","msg":"test"}').toString('hex');
                  setPayload(samplePayload);
                }}
                className="w-full bg-gray-400 text-white py-2 rounded-md hover:bg-gray-500"
              >
                Load Sample
              </button>
            </div>
          </form>
        </div>

        {/* Response */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Response</h2>

          {error && <div className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</div>}

          {response ? (
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-2">Input Index</p>
                <p className="font-mono bg-gray-100 p-2 rounded text-sm">{response.index || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Status</p>
                <p className="font-mono bg-gray-100 p-2 rounded text-sm">{response.status || 'OK'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-2">Response</p>
                <div className="relative">
                  <code className="block font-mono bg-gray-100 p-3 rounded text-xs overflow-auto max-h-32 break-all">
                    {JSON.stringify(response, null, 2)}
                  </code>
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(response, null, 2))}
                    className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-gray-500 text-sm">Response will appear here</div>
          )}
        </div>
      </div>
    </div>
  );
}
