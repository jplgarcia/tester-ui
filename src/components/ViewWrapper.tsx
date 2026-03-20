import { ExternalLink } from 'lucide-react';

interface ViewWrapperProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function ViewWrapper({ title, subtitle, children }: ViewWrapperProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-end border-b border-slate-800 pb-6">
        <div>
          <h2 className="text-3xl font-bold text-white">{title}</h2>
          <p className="text-slate-400 mt-1">{subtitle}</p>
        </div>
        <a
          href="https://docs.cartesi.io"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition-colors border border-slate-700"
        >
          <ExternalLink size={16} /> Docs
        </a>
      </div>
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 min-h-96">
        {children}
      </div>
    </div>
  );
}
