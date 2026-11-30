
'use client';

import { useMemo } from 'react';
import { 
  MoreVertical, 
  Mail, 
  Edit, 
  Trash2, 
  Key
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';

const mockUsers = [
  { id: '1', name: 'أحمد المطور', email: 'admin@bindowal.com', phone: '777111222', role: 'top_management', dept: 'it', status: 'active', joined: '2023-01-10' },
  { id: '2', name: 'سارة محمد', email: 'sarah.m@bindowal.com', phone: '777333444', role: 'manager', dept: 'customer_service', status: 'active', joined: '2023-03-15' },
  { id: '3', name: 'عمر المختار', email: 'omar.k@bindowal.com', phone: '777555666', role: 'employee', dept: 'transfers', status: 'inactive', joined: '2024-01-20' },
];

interface UsersTableProps {
  search: string;
  statusFilter: string;
  roleFilter: string;
  dateFrom: string;
  dateTo: string;
}

export function UsersTable({ search, statusFilter, roleFilter, dateFrom, dateTo }: UsersTableProps) {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  const filteredUsers = useMemo(() => {
    return mockUsers.filter(u => {
      const matchesSearch = u.name.includes(search) || u.email.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      
      const userDate = new Date(u.joined);
      const matchesFrom = !dateFrom || userDate >= new Date(dateFrom);
      const matchesTo = !dateTo || userDate <= new Date(dateTo);

      return matchesSearch && matchesStatus && matchesRole && matchesFrom && matchesTo;
    });
  }, [search, statusFilter, roleFilter, dateFrom, dateTo]);

  return (
    <div className="bg-card rounded-md border shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow className="h-14">
            <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
            <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('departments')}</TableHead>
            <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('roles')}</TableHead>
            <TableHead className={cn("font-black uppercase text-[10px] tracking-widest", isRtl ? "text-right" : "text-left")}>{t('status')}</TableHead>
            <TableHead className="text-center font-black uppercase text-[10px] tracking-widest">{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredUsers.length > 0 ? filteredUsers.map((user) => (
            <TableRow key={user.id} className="hover:bg-muted/10 transition-colors border-b-border/30 h-16">
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 rounded-md">
                    <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-xs font-black">{user.name}</span>
                    <span className="text-[9px] text-muted-foreground ltr flex items-center gap-1 opacity-70"><Mail className="w-2.5 h-2.5" /> {user.email}</span>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="outline" className="text-[9px] font-bold border-none bg-muted/40 text-muted-foreground px-2 py-1 uppercase">
                  {t(user.dept as any)}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge className="text-[9px] font-black bg-primary/10 text-primary border-none uppercase px-2 py-1">
                  {t(user.role as any)}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <div className={cn("w-1.5 h-1.5 rounded-full", user.status === 'active' ? "bg-green-500 animate-pulse" : "bg-slate-300")} />
                  <span className="text-[10px] font-black">{user.status === 'active' ? t('active') : t('banned_status')}</span>
                </div>
              </TableCell>
              <TableCell className="text-center">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md"><MoreVertical className="w-4 h-4 text-muted-foreground" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-56 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
                     <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5">
                        <Edit className="w-4 h-4 text-blue-500" /> {t('edit')}
                     </DropdownMenuItem>
                     <div className="h-px bg-muted my-1" />
                     <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5">
                        <Trash2 className="w-4 h-4" /> {t('delete')}
                     </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic opacity-50 font-bold">
                 {lang === 'ar' ? 'لا يوجد نتائج مطابقة للبحث...' : 'No matching results found...'}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
