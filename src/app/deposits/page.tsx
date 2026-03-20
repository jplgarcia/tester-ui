'use client';

import { useState } from 'react';

export default function Page() {
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !amount) {
      setMessage('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      // This would interact with your portal contract via wagmi/viem
      setMessage(`Deposit initiated: ${amount} ETH to ${address}`);
      // TODO: Implement actual contract interaction
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">ETH Deposits</h1>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Deposit Form */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Deposit ETH</h2>
          <form onSubmit={handleDeposit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="0x..."
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Amount (ETH)</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.0"
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? 'Processing...' : 'Deposit'}
            </button>
          </form>
        </div>

        {/* Info Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-4">Deposit Info</h2>
          <div className="space-y-2 text-sm">
            <p>
              <strong>Portal Address:</strong>
              <br />
              <code className="bg-gray-100 px-2 py-1 rounded text-xs break-all">0x...</code>
            </p>
            <p>
              <strong>Network:</strong>
              <br />
              Anvil (localhost)
            </p>
            <p>
              <strong>Status:</strong>
              <br />
              {message || 'Ready'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
