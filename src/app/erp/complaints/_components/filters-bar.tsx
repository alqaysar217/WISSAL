
'use client';

import { Search, Filter, Calendar, LayoutGrid, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useERP } from '@/context/erp-context';

interface Props {
  search: string;
  setSearch: (v: string) => void;
}

export function FiltersBar({ search, setSearch }: Props) {
  const { t } = useERP();

  return (
    <Card className="border-none shadow-sm bg-card/60 backdrop-blur-md rounded-xl overflow-hidden border border-border/50">
      <CardContent className="p-5 flex flex-wrap gap-4 items-center">
        {/* Search Field with Prefix Icon */}
        <div className="relative flex-1 min-w-[280px]">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/60" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 pr-11 bg-background/50 border-border/50 focus:ring-primary/20 rounded-lg text-sm font-medium" 
            placeholder={t('search_placeholder')} 
          />
        </div>

        {/* Status Filter */}
        <Button variant="outline" className="h-12 px-5 gap-2 border-border/50 hover:bg-primary/5 rounded-lg">
          <Filter className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold">{t('status')}</span>
        </Button>

        {/* Category Filter */}
        <Button variant="outline" className="h-12 px-5 gap-2 border-border/50 hover:bg-primary/5 rounded-lg">
          <LayoutGrid className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold">المجال</span>
        </Button>

        {/* Date Range Selector */}
        <Button variant="outline" className="h-12 px-5 gap-2 border-border/50 hover:bg-primary/5 rounded-lg">
          <Calendar className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold">{t('date_range')}</span>
        </Button>

        <div className="w-px h-8 bg-border/50 hidden lg:block" />

        {/* Reset Filter Button */}
        <Button variant="ghost" className="h-12 px-4 text-primary font-bold hover:bg-primary/5 gap-2 group">
          <RotateCcw className="w-4 h-4 group-hover:rotate-[-180deg] transition-transform duration-500" />
          {t('reset')}
        </Button>
      </CardContent>
    </Card>
  );
}
