
'use client';

import { BottomNav } from '@/components/wissal/BottomNav';
import { Header } from '@/components/wissal/Header';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mobile-container min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 w-full overflow-x-hidden relative">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
