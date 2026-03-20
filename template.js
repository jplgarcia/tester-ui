import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  FileText, 
  CheckCircle, 
  Search, 
  Zap, 
  Globe, 
  Target,
  Menu,
  X,
  ChevronRight,
  ExternalLink,
  Activity,
  Box,
  Cpu
} from 'lucide-react';

// --- Components ---

const Navbar = ({ activeTab, setActiveTab }) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: Activity },
    { id: 'deposits', label: 'Deposits', icon: ArrowDownLeft },
    { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpRight },
    { id: 'notices', label: 'Notices', icon: FileText },
    { id: 'vouchers', label: 'Vouchers', icon: CheckCircle },
    { id: 'inspect', label: 'Inspect', icon: Search },
  ];

  return (
    <nav className="bg-slate-900/50 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Cpu className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              Cartesi Tester
            </span>
            <span className="ml-2 px-2 py-0.5 text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full">
              v2.0
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:block">
            <div className="flex items-baseline space-x-4">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-300 p-2">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 px-2 pt-2 pb-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsOpen(false);
              }}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:bg-slate-800"
            >
              <div className="flex items-center gap-2">
                <item.icon size={18} />
                {item.label}
              </div>
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};

const Card = ({ title, description, icon: Icon, onClick, colorClass = "blue" }) => {
  const colorMap = {
    blue: "hover:border-blue-500/50 group-hover:text-blue-400",
    purple: "hover:border-purple-500/50 group-hover:text-purple-400",
    green: "hover:border-green-500/50 group-hover:text-green-400",
    orange: "hover:border-orange-500/50 group-hover:text-orange-400",
  };

  return (
    <div 
      onClick={onClick}
      className="group relative p-6 bg-slate-800/40 border border-slate-700/50 rounded-2xl hover:bg-slate-800/60 transition-all cursor-pointer overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Icon size={80} />
      </div>
      
      <div className="relative z-10">
        <div className={`w-12 h-12 flex items-center justify-center rounded-xl bg-slate-900 mb-4 border border-slate-700 transition-colors ${colorMap[colorClass]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-semibold text-white mb-2 flex items-center gap-2">
          {title}
          <ChevronRight size={16} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
        </h3>
        <p className="text-slate-400 text-sm leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
};

// --- View Components ---

const DashboardOverview = ({ setActiveTab }) => (
  <div className="space-y-8 animate-in fade-in duration-500">
    <div className="text-center max-w-2xl mx-auto space-y-4">
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
        Cartesi Rollups <span className="text-blue-500">Tester</span>
      </h1>
      <p className="text-slate-400 text-lg">
        A comprehensive interface to test and interact with your Cartesi application logic on-chain.
      </p>
      <div className="flex flex-wrap justify-center gap-4 text-sm font-medium">
        <span className="flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full border border-yellow-500/20">
          <Zap size={14} /> Fast & Interactive
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full border border-blue-500/20">
          <Globe size={14} /> Web3 Enabled
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-500 rounded-full border border-red-500/20">
          <Target size={14} /> Developer Focused
        </span>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card 
        title="Deposits" 
        description="Bridge assets from Ethereum L1 to your Cartesi DApp. Supports EtherPortal for ETH and generic ERC-20 portals."
        icon={ArrowDownLeft}
        colorClass="blue"
        onClick={() => setActiveTab('deposits')}
      />
      <Card 
        title="Withdrawals" 
        description="Manage the lifecycle of outgoing transactions. Request withdrawals from the L2 environment."
        icon={ArrowUpRight}
        colorClass="purple"
        onClick={() => setActiveTab('withdrawals')}
      />
      <Card 
        title="Notices" 
        description="View informational events emitted by your application logic. Essential for tracking state changes."
        icon={FileText}
        colorClass="green"
        onClick={() => setActiveTab('notices')}
      />
      <Card 
        title="Vouchers" 
        description="Validate and execute actions on L1. Vouchers require a proof to be executed once the epoch is sealed."
        icon={CheckCircle}
        colorClass="orange"
        onClick={() => setActiveTab('vouchers')}
      />
      <Card 
        title="Inspect" 
        description="Send read-only requests to the DApp's state machine to query data without spending gas."
        icon={Search}
        colorClass="blue"
        onClick={() => setActiveTab('inspect')}
      />
      <div className="p-6 rounded-2xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center text-center space-y-3 opacity-60">
        <Box className="text-slate-600" />
        <span className="text-slate-500 text-sm font-medium">More modules coming soon...</span>
      </div>
    </div>
  </div>
);

const ViewWrapper = ({ title, children, subtitle }) => (
  <div className="max-w-4xl mx-auto space-y-6 animate-in slide-in-from-bottom-4 duration-500">
    <div className="flex justify-between items-end border-b border-slate-800 pb-6">
      <div>
        <h2 className="text-3xl font-bold text-white">{title}</h2>
        <p className="text-slate-400 mt-1">{subtitle}</p>
      </div>
      <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-700">
        <ExternalLink size={16} /> Docs
      </button>
    </div>
    <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 min-h-[400px]">
      {children}
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [walletConnected, setWalletConnected] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardOverview setActiveTab={setActiveTab} />;
      case 'deposits':
        return (
          <ViewWrapper title="Deposits" subtitle="Send ETH or ERC-20 to the Cartesi application">
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 text-blue-400 text-sm">
                Connect your wallet to L1 (Sepolia/Localhost) to start bridging.
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-slate-400 text-sm font-medium mb-2">Amount (ETH)</label>
                  <input type="text" placeholder="0.1" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                <button className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all shadow-lg shadow-blue-900/20">
                  Send to EtherPortal
                </button>
              </div>
            </div>
          </ViewWrapper>
        );
      case 'inspect':
        return (
          <ViewWrapper title="Inspect State" subtitle="Read-only queries to the DApp state machine">
             <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3.5 text-slate-500" size={18} />
                  <input 
                    type="text" 
                    placeholder="e.g. balance/0x123..." 
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 outline-none" 
                  />
                </div>
                <div className="bg-slate-950 rounded-lg border border-slate-800 p-4 font-mono text-sm text-slate-400 min-h-[200px]">
                  {`// Inspect result will appear here...`}
                </div>
                <button className="w-full py-3 bg-slate-100 hover:bg-white text-slate-950 font-bold rounded-lg transition-all">
                  Run Query
                </button>
              </div>
          </ViewWrapper>
        );
      default:
        return (
          <ViewWrapper title={activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} subtitle={`Manage your ${activeTab} lifecycle`}>
            <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 py-12">
              <Activity size={48} className="animate-pulse" />
              <p>Module interaction logic for {activeTab} ready for implementation.</p>
            </div>
          </ViewWrapper>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {renderContent()}
      </main>

      <footer className="mt-auto py-8 border-t border-slate-900 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-6 text-slate-500 text-sm mb-4">
            <a href="#" className="hover:text-blue-400 transition-colors">Documentation</a>
            <a href="#" className="hover:text-blue-400 transition-colors">GitHub</a>
            <a href="#" className="hover:text-blue-400 transition-colors">Cartesi Explorer</a>
          </div>
          <p className="text-slate-600 text-xs">
            Built for Cartesi Rollups v2.0 • Decentralized Computation Powered by Linux
          </p>
        </div>
      </footer>

      {/* Connection Indicator */}
      <div className="fixed bottom-6 right-6">
        <button 
          onClick={() => setWalletConnected(!walletConnected)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border shadow-2xl transition-all ${
            walletConnected 
              ? 'bg-green-500/10 border-green-500/30 text-green-400' 
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <div className={`w-2 h-2 rounded-full ${walletConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
          <span className="text-sm font-semibold">{walletConnected ? '0x71C...4f3' : 'Wallet Disconnected'}</span>
        </button>
      </div>
    </div>
  );
}