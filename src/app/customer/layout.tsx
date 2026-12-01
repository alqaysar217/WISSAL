'use client';

import { BottomNav } from '@/components/wissal/BottomNav';
import { Header } from '@/components/wissal/Header';
import { CustomerProvider } from '@/context/customer-context';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CustomerProvider>
      <div className="mobile-container min-h-screen flex flex-col bg-background transition-colors duration-500">
        <Header />
        <main className="flex-1 w-full overflow-x-hidden relative">
          {children}
        </main>
        <BottomNav />
      </div>
    </CustomerProvider>
  );
}
