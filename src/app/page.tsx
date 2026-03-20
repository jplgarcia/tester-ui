import Link from 'next/link';
import { ArrowDownLeft, ArrowUpRight, FileText, CheckCircle, Search, Zap, Globe, Target, ChevronRight, Box, Activity } from 'lucide-react';

const APP_ADDRESS = process.env.NEXT_PUBLIC_APP_ADDRESS || 'Not configured';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:6751';

const features = [
  { href: '/deposits',    label: 'Deposits',    icon: ArrowDownLeft, color: 'blue',   desc: 'Bridge assets from Ethereum L1 to your Cartesi DApp. Supports EtherPortal for ETH and generic ERC-20 portals.' },
  { href: '/withdrawals', label: 'Withdrawals', icon: ArrowUpRight,  color: 'purple', desc: 'Manage the lifecycle of outgoing transactions. Request withdrawals from the L2 environment.' },
  { href: '/notices',     label: 'Notices',     icon: FileText,      color: 'green',  desc: 'View informational events emitted by your application logic. Essential for tracking state changes.' },
  { href: '/vouchers',    label: 'Vouchers',    icon: CheckCircle,   color: 'orange', desc: 'Validate and execute actions on L1. Vouchers require a proof to be executed once the epoch is sealed.' },
  { href: '/inspect',     label: 'Inspect',     icon: Search,        color: 'blue',   desc: 'Send read-only requests to query DApp state without spending gas.' },
  { href: '/advance',     label: 'Advance',     icon: Zap,           color: 'purple', desc: 'Send raw advance inputs directly to the application state machine.' },
];

const colorMap: Record<string, string> = {
  blue:   'group-hover:border-blue-500/50 group-hover:text-blue-400',
  purple: 'group-hover:border-purple-500/50 group-hover:text-purple-400',
  green:  'group-hover:border-green-500/50 group-hover:text-green-400',
  orange: 'group-hover:border-orange-500/50 group-hover:text-orange-400',
};

export default function Home() {
  return (
    <div className="space-y-12">
      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
          Cartesi Rollups <span className="text-blue-500">Tester</span>
        </h1>
        <p className="text-slate-400 text-lg">
          A comprehensive interface to test and interact with your Cartesi application logic on-chain.
        </p>
        <div className="flex flex-wrap justify-center gap-3 text-sm font-medium">
          <span className="flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full border border-yellow-500/20">
            <Zap size={14} /> Fast &amp; Interactive
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full border border-blue-500/20">
            <Globe size={14} /> Web3 Enabled
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-500 rounded-full border border-red-500/20">
            <Target size={14} /> Developer Focused
          </span>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            className="group relative p-6 bg-slate-800/40 border border-slate-700/50 rounded-2xl hover:bg-slate-800/60 transition-all cursor-pointer overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <f.icon size={80} />
            </div>
            <div className="relative z-10">
              <div className={`w-12 h-12 flex items-center justify-center rounded-xl bg-slate-900 mb-4 border border-slate-700 transition-colors ${colorMap[f.color]}`}>
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
                {f.label}
                <ChevronRight size={16} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          </Link>
        ))}
        <div className="p-6 rounded-2xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center text-center space-y-3 opacity-60">
          <Box className="text-slate-600" />
          <span className="text-slate-500 text-sm font-medium">More modules coming soon...</span>
        </div>
      </div>

      {/* Config */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="text-blue-400" size={20} />
          <h2 className="text-xl font-bold text-white">Current Configuration</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm font-medium text-slate-400 mb-2">App Address</p>
            <code className="block font-mono text-xs bg-slate-950 border border-slate-800 text-green-400 p-3 rounded-lg break-all">{APP_ADDRESS}</code>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400 mb-2">Node URL</p>
            <code className="block font-mono text-xs bg-slate-950 border border-slate-800 text-green-400 p-3 rounded-lg break-all">{BASE_URL}</code>
          </div>
        </div>
      </div>
    </div>
  );
}
