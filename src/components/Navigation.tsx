'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <div className="text-2xl font-bold">⛓️</div>
            <Link href="/" className="text-xl font-bold hover:text-blue-100">
              Cartesi Tester UI
            </Link>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md hover:bg-blue-500"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className={`${isOpen ? 'block' : 'hidden'} md:block`}>
            <div className="flex flex-col md:flex-row gap-4 md:gap-0">
              <Link href="/deposits" className="px-3 py-2 rounded-md hover:bg-blue-500">
                Deposits
              </Link>
              <Link href="/withdrawals" className="px-3 py-2 rounded-md hover:bg-blue-500">
                Withdrawals
              </Link>
              <Link href="/notices" className="px-3 py-2 rounded-md hover:bg-blue-500">
                Notices
              </Link>
              <Link href="/vouchers" className="px-3 py-2 rounded-md hover:bg-blue-500">
                Vouchers
              </Link>
              <Link href="/inspect" className="px-3 py-2 rounded-md hover:bg-blue-500">
                Inspect
              </Link>
              <Link href="/advance" className="px-3 py-2 rounded-md hover:bg-blue-500">
                Advance
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
