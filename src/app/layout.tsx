import type { Metadata } from 'next';
import Navigation from '@/components/Navigation';
import { ConfigProvider } from '@/context/ConfigContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cartesi Tester UI',
  description: 'Interface to test Cartesi Rollups features',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-200 font-sans">
        <ConfigProvider>
          <Navigation />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            {children}
          </main>
          <footer className="mt-auto py-8 border-t border-slate-900 bg-slate-950/50">
            <div className="max-w-7xl mx-auto px-4 text-center">
              <div className="flex items-center justify-center gap-6 text-slate-500 text-sm mb-4">
                <a href="https://docs.cartesi.io" className="hover:text-blue-400 transition-colors">Documentation</a>
                <a href="https://github.com/jplgarcia/tester" className="hover:text-blue-400 transition-colors">GitHub</a>
                <a href="https://explorer.cartesi.io" className="hover:text-blue-400 transition-colors">Cartesi Explorer</a>
              </div>
              <p className="text-slate-600 text-xs">Built for Cartesi Rollups v2.0 • Decentralized Computation Powered by Linux</p>
            </div>
          </footer>
        </ConfigProvider>
      </body>
    </html>
  );
}
