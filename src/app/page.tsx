import Link from 'next/link';

const APP_ADDRESS = process.env.NEXT_PUBLIC_APP_ADDRESS || 'Not configured';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:6751';

export default function Home() {
  const features = [
    {
      title: 'Deposits',
      description: 'Send ETH to the Cartesi application via EtherPortal',
      href: '/deposits',
      icon: '💰',
    },
    {
      title: 'Withdrawals',
      description: 'Request withdrawals from the application and execute vouchers',
      href: '/withdrawals',
      icon: '🏦',
    },
    {
      title: 'Notices',
      description: 'View notices emitted by the application',
      href: '/notices',
      icon: '📬',
    },
    {
      title: 'Vouchers',
      description: 'Validate and execute vouchers on L1',
      href: '/vouchers',
      icon: '✅',
    },
    {
      title: 'Inspect',
      description: 'Send raw inspect requests to the application',
      href: '/inspect',
      icon: '🔍',
    },
    {
      title: 'Advance',
      description: 'Send raw advance inputs to the application',
      href: '/advance',
      icon: '⚡',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4">Cartesi Rollups Tester</h1>
        <p className="text-xl text-gray-600">
          A comprehensive interface to test and interact with your Cartesi application
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <Link
            key={feature.href}
            href={feature.href}
            className="bg-white rounded-lg shadow hover:shadow-lg transition p-6 group"
          >
            <div className="text-4xl mb-3">{feature.icon}</div>
            <h2 className="text-xl font-bold mb-2 group-hover:text-blue-600">{feature.title}</h2>
            <p className="text-gray-600 text-sm">{feature.description}</p>
          </Link>
        ))}
      </div>

      <div className="mt-12 bg-blue-50 rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-4">Quick Start</h2>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>Make sure your Cartesi application is running (e.g., via <code className="bg-gray-200 px-2 py-1 rounded">cartesi run</code>)</li>
          <li>Configure the API endpoint in environment variables (default: <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:6751</code>)</li>
          <li>Navigate to the feature you want to test using the menu above</li>
          <li>Use the forms to interact with your application</li>
        </ol>
      </div>

      <div className="mt-8 bg-gray-50 rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-4">Configuration</h2>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">App Address:</p>
            <code className="block bg-gray-200 p-3 rounded text-sm overflow-auto break-all">
              {APP_ADDRESS}
            </code>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Node URL:</p>
            <code className="block bg-gray-200 p-3 rounded text-sm overflow-auto">
              {BASE_URL}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
