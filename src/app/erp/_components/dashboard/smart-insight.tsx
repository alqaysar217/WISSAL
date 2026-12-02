
'use client';

import { useERP } from '@/context/erp-context';
import { Button } from '@/components/ui/button';
import { Zap } from 'lucide-react';

export function SmartInsight() {
  const { t } = useERP();

  return (
    <div className="bg-[#0a192f] p-6 rounded-2xl text-white relative overflow-hidden shadow-2xl border-l-4 border-primary mt-6">
       <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
             <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20">
                <Zap className="w-8 h-8 text-white animate-pulse" />
             </div>
             <div className="flex flex-col gap-1">
                <h3 className="text-lg font-black uppercase tracking-widest">{t('smart_monitoring_alert')}</h3>
                <p className="text-white/60 text-[11px] font-medium max-w-xl leading-relaxed">
                   {t('smart_alert_desc')}
                </p>
             </div>
          </div>
          <Button className="bg-white text-primary hover:bg-white/90 font-black border-none px-10 h-11 shadow-2xl transition-transform active:scale-95 text-xs rounded-md">
             {t('view_analysis')}
          </Button>
       </div>
       <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32 opacity-20" />
    </div>
  );
}
