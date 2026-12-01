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
      <div className="mobile-container min-h-screen flex flex-col bg-background transition-colors duration-500 overflow-hidden relative">
        {/* الخلفية السداسية العالمية */}
        <div className="bg-hex-pattern" />
        
        {/* وهج ديكوري */}
        <div className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px] pointer-events-none" />

        <Header />
        <main className="flex-1 w-full overflow-x-hidden relative z-10">
          {children}
        </main>
        <BottomNav />
      </div>
    </CustomerProvider>
  );
}