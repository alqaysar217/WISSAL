
'use client';

import { Search, RotateCcw, Filter, Download, Calendar, ArrowDownWideNarrow } from 'lucide-react';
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
  sortOrder: 'asc' | 'desc';
  setSortOrder: (v: 'asc' | 'desc') => void;
  onReset: () => void;
  onExport: () => void;
}

export function FiltersBar({ 
  search, setSearch, status, setStatus, priority, setPriority, 
  dateFrom, setDateFrom, dateTo, setDateTo, sortOrder, setSortOrder, onReset, onExport 
}: FiltersBarProps) {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-md border border-border shadow-sm">
      <div className="flex flex-wrap items-center gap-3">
        
        {/* 1. Search Engine */}
        <div className="relative flex-1 min-w-[200px] group">
          <Search className={cn(
            "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
            isRtl ? "right-3" : "left-3"
          )} />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-xs font-bold placeholder:text-muted-foreground/40 transition-all",
              isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
            )} 
            placeholder={t('search_placeholder')} 
          />
        </div>

        {/* 2. Sorting */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-accent hover:text-accent-foreground transition-all rounded-md shadow-sm shrink-0">
              <ArrowDownWideNarrow className="w-3.5 h-3.5 text-primary" /> {t('sort_by')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-1 rounded-md border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
             <button 
               onClick={() => setSortOrder('desc')}
               className={cn("w-full text-right px-3 py-2 text-[11px] font-bold rounded-md hover:bg-primary/5 transition-colors", sortOrder === 'desc' && "bg-primary/5 text-primary")}
             >
                {t('descending')}
             </button>
             <button 
               onClick={() => setSortOrder('asc')}
               className={cn("w-full text-right px-3 py-2 text-[11px] font-bold rounded-md hover:bg-primary/5 transition-colors", sortOrder === 'asc' && "bg-primary/5 text-primary")}
             >
                {t('ascending')}
             </button>
          </PopoverContent>
        </Popover>

        {/* 3. Period Selection */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-accent hover:text-accent-foreground transition-all rounded-md shadow-sm shrink-0">
              <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
              {(dateFrom || dateTo) && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[8px] text-white animate-in zoom-in font-black">
                  !
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4 rounded-md border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                <input 
                  type="date" 
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none dark:invert dark:hue-rotate-180"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                <input 
                  type="date" 
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none dark:invert dark:hue-rotate-180"
                />
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {/* 4. Filter Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-accent hover:text-accent-foreground transition-all rounded-md shadow-sm shrink-0">
              <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-4 rounded-md border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-muted-foreground">{t('status')}</label>
                <Select value={status} onValueChange={setStatus} dir={isRtl ? 'rtl' : 'ltr'}>
                  <SelectTrigger className="h-9 font-bold text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" className="font-bold">{t('all_statuses')}</SelectItem>
                    <SelectItem value="NEW" className="font-bold">{t('status_new')}</SelectItem>
                    <SelectItem value="IN_REVIEW" className="font-bold">{t('status_in_review')}</SelectItem>
                    <SelectItem value="SOLVED" className="font-bold">{t('status_solved')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-muted-foreground">{t('priority')}</label>
                <Select value={priority} onValueChange={setPriority} dir={isRtl ? 'rtl' : 'ltr'}>
                  <SelectTrigger className="h-9 font-bold text-xs">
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

        {/* 5. Export & Reset */}
        <Button variant="outline" onClick={onExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-accent hover:text-accent-foreground transition-all rounded-md shadow-sm">
          <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
        </Button>

        <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-md transition-all" onClick={onReset}>
          <RotateCcw className="w-4 h-4" />
        </Button>

      </div>
    </div>
  );
}
