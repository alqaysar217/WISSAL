'use client';

import { BottomNav } from '@/components/wissal/BottomNav';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mobile-container pb-24 min-h-screen">
      <main className="flex-1 w-full animate-in fade-in duration-500">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
