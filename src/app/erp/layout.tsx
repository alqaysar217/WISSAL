'use client';

import { Sidebar } from '@/components/erp/Sidebar';
import { Header } from '@/components/erp/Header';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';

export default function ERPLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen bg-[#f8fafc] text-foreground w-full" dir="rtl">
        <Sidebar />
        <SidebarInset className="flex-1 flex flex-col min-w-0 bg-transparent">
          <Header />
          <main className="flex-1 overflow-y-auto relative p-6">
            {/* Subtle Tech Background Pattern for ERP */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.015]" 
              style={{ 
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
                backgroundSize: '52px 45px'
              }} 
            />
            <div className="relative z-10 max-w-[1600px] mx-auto">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
