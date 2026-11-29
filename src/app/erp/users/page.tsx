
'use client';

import { useState } from 'react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  UserCircle, 
  Mail, 
  Shield, 
  Building2,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const mockUsers = [
  { 
    id: '1', 
    name: 'أحمد المطور', 
    email: 'admin@bindowal.com', 
    role: 'admin', 
    dept: 'it', 
    status: 'active',
    img: ''
  },
  { 
    id: '2', 
    name: 'سارة محمد', 
    email: 'sarah.m@bindowal.com', 
    role: 'manager', 
    dept: 'customer_service', 
    status: 'active',
    img: ''
  },
  { 
    id: '3', 
    name: 'عمر المختار', 
    email: 'omar.k@bindowal.com', 
    role: 'employee', 
    dept: 'transfers', 
    status: 'inactive',
    img: ''
  },
];

export default function UsersManagement() {
  const { t, lang } = useERP();
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-foreground">{t('users')}</h1>
          <p className="text-muted-foreground text-xs">{t('add_user')}</p>
        </div>
        <Button className="bg-premium-gradient border-none font-bold gap-2">
          <Plus className="w-4 h-4" /> {t('add')}
        </Button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 group">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pr-10 h-11 bg-card border-border/50 focus:ring-primary/10"
            placeholder={t('search_placeholder')}
          />
        </div>
      </div>

      <div className="bg-card rounded-md border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[250px]">{t('customer')}</TableHead>
              <TableHead>{t('departments')}</TableHead>
              <TableHead>{t('roles')}</TableHead>
              <TableHead>{t('status')}</TableHead>
              <TableHead className="text-left">{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockUsers.map((user) => (
              <TableRow key={user.id} className="hover:bg-muted/10">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 rounded-md border border-primary/10">
                      <AvatarImage src={user.img} />
                      <AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black">
                        {user.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{user.name}</span>
                      <span className="text-[10px] text-muted-foreground">{user.email}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium">
                    <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                    {t(user.dept as any)}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[9px] font-black bg-slate-50 border-slate-200">
                    {t(user.role as any)}
                  </Badge>
                </TableCell>
                <TableCell>
                  {user.status === 'active' ? (
                    <div className="flex items-center gap-1 text-green-600 text-[10px] font-black">
                      <CheckCircle2 className="w-3 h-3" /> مفعّل
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-muted-foreground text-[10px] font-black">
                      <XCircle className="w-3 h-3" /> معطل
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-left">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-md">
                      <DropdownMenuItem className="gap-2 text-xs font-bold">
                        <Edit className="w-3.5 h-3.5" /> {t('edit')}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 text-xs font-bold text-destructive">
                        <Trash2 className="w-3.5 h-3.5" /> {t('delete')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
