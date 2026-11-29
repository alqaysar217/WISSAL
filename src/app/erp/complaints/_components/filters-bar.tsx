
'use client';

import { Search, RotateCcw, Filter, Download, Calendar as CalendarIcon, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface FiltersBarProps {
  search: string;
  setSearch: (v: string) => void;
  status: string;
  setStatus: (v: string) => void;
  priority: string;
  setPriority: (v: string) => void;
  dateFrom: string;
  setDateFrom: (v: string) => void;
  dateTo: string;
  setDateTo: (v: string) => void;
  onReset: () => void;
  onExport: () => void;
}

export function FiltersBar({ 
  search, setSearch, status, setStatus, priority, setPriority, 
  dateFrom, setDateFrom, dateTo, setDateTo, onReset, onExport 
}: FiltersBarProps) {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="flex flex-col gap-4 bg-white/80 backdrop-blur-md p-4 rounded-md border border-primary/5 shadow-sm">
      <div className="flex flex-col lg:flex-row gap-4 items-center">
        {/* Search Engine */}
        <div className="relative flex-1 group w-full">
          <Search className={cn(
            "absolute top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground transition-colors group-focus-within:text-primary",
            isRtl ? "right-3.5" : "left-3.5"
          )} />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "h-12 bg-white border-primary/10 focus:ring-primary/5 rounded-md text-sm font-bold placeholder:text-muted-foreground/50 shadow-sm",
              isRtl ? "pr-11 pl-4" : "pl-11 pr-4"
            )} 
            placeholder={t('search_placeholder')} 
          />
        </div>

        {/* Date Range Group */}
        <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
          <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-md border border-primary/5 shrink-0">
            <div className="flex flex-col gap-0.5">
              <label className="text-[9px] font-black text-muted-foreground uppercase px-1">{t('date_from')}</label>
              <input 
                type="date" 
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="bg-transparent text-[11px] font-bold outline-none border-none h-6 px-1 w-28"
              />
            </div>
            <div className="w-px h-6 bg-slate-200" />
            <div className="flex flex-col gap-0.5">
              <label className="text-[9px] font-black text-muted-foreground uppercase px-1">{t('date_to')}</label>
              <input 
                type="date" 
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="bg-transparent text-[11px] font-bold outline-none border-none h-6 px-1 w-28"
              />
            </div>
          </div>

          <div className="h-10 w-px bg-slate-200 hidden lg:block" />

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-12 px-5 gap-2 border-primary/10 font-bold text-xs bg-white hover:bg-slate-50 transition-all rounded-md shadow-sm">
                  <Filter className="w-4 h-4 text-primary" /> {t('filters')}
                  {(status !== 'all' || priority !== 'all') && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] text-white animate-in zoom-in">
                      { (status !== 'all' ? 1 : 0) + (priority !== 'all' ? 1 : 0) }
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4 rounded-md border-primary/5 shadow-2xl" align={isRtl ? "start" : "end"}>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-muted-foreground">{t('status')}</label>
                    <Select value={status} onValueChange={setStatus} dir={isRtl ? 'rtl' : 'ltr'}>
                      <SelectTrigger className="h-10 font-bold text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="font-bold">{t('all_statuses')}</SelectItem>
                        <SelectItem value="NEW" className="font-bold">{t('new')}</SelectItem>
                        <SelectItem value="IN_REVIEW" className="font-bold">{t('in_review')}</SelectItem>
                        <SelectItem value="SOLVED" className="font-bold">{t('solved')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-muted-foreground">{t('priority')}</label>
                    <Select value={priority} onValueChange={setPriority} dir={isRtl ? 'rtl' : 'ltr'}>
                      <SelectTrigger className="h-10 font-bold text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="font-bold">{t('all_priorities')}</SelectItem>
                        <SelectItem value="CRITICAL" className="font-bold">{t('critical')}</SelectItem>
                        <SelectItem value="HIGH" className="font-bold">{t('high')}</SelectItem>
                        <SelectItem value="MEDIUM" className="font-bold">{t('medium')}</SelectItem>
                        <SelectItem value="LOW" className="font-bold">{t('low')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button 
              variant="outline" 
              onClick={onExport}
              className="h-12 px-5 gap-2 border-primary/10 font-bold text-xs bg-white hover:bg-slate-50 transition-all rounded-md shadow-sm"
            >
              <Download className="w-4 h-4 text-green-600" /> {t('export')}
            </Button>

            <Button 
              variant="ghost" 
              size="icon" 
              className="h-12 w-12 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-md transition-all shadow-sm" 
              onClick={onReset}
              title={t('reset_filters')}
            >
              <RotateCcw className="w-4.5 h-4.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
