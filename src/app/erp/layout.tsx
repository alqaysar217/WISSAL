
'use client';

import { Sidebar } from '@/components/erp/Sidebar';
import { Header } from '@/components/erp/Header';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { ERPProvider, useERP } from '@/context/erp-context';

function ERPLayoutContent({ children }: { children: React.ReactNode }) {
  const { lang } = useERP();
  
  return (
    <SidebarProvider defaultOpen={true}>
      <div 
        className="flex min-h-screen bg-background text-foreground w-full font-body transition-colors duration-300" 
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
      >
        <Sidebar />
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent">
          <Header />
          <main className="flex-1 overflow-y-auto relative p-6 lg:p-8">
            <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" 
              style={{ 
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
                backgroundSize: '52px 45px'
              }} 
            />
            <div className="relative z-10 max-w-7xl mx-auto space-y-8">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

export default function ERPLayout({ children }: { children: React.ReactNode }) {
  return (
    <ERPProvider>
      <ERPLayoutContent>{children}</ERPLayoutContent>
    </ERPProvider>
  );
}
