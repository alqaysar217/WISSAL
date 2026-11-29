
'use client';

import { Search, RotateCcw, LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';

export function FiltersBar({ search, setSearch }: { search: string, setSearch: (v: string) => void }) {
  const { t, lang } = useERP();

  return (
    <div className="flex flex-col md:flex-row gap-4 items-center bg-white/50 backdrop-blur-sm p-3 rounded-md border border-border/50">
      {/* View Switchers */}
      <div className="flex items-center gap-1 bg-muted/40 p-1 rounded-md border">
        <Button variant="ghost" size="icon" className="h-8 w-8 bg-white shadow-sm text-primary">
          <LayoutGrid className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-50">
          <List className="w-4 h-4" />
        </Button>
      </div>

      <div className="w-px h-6 bg-border hidden md:block" />

      {/* Advanced Search */}
      <div className="relative flex-1 group">
        <Search className={cn(
          "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
          lang === 'ar' ? "right-3.5" : "left-3.5"
        )} />
        <Input 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={cn(
            "h-10 bg-white border-border/50 focus:ring-primary/10 rounded-md text-xs font-medium placeholder:text-muted-foreground/50",
            lang === 'ar' ? "pr-11 pl-4" : "pl-11 pr-4"
          )} 
          placeholder={t('search_placeholder')} 
        />
      </div>

      <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:bg-primary/5 hover:text-primary" onClick={() => setSearch('')}>
        <RotateCcw className="w-4 h-4" />
      </Button>
    </div>
  );
}
