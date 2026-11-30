'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '@/lib/translations';

interface ERPContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isAIEnabled: boolean;
  setIsAIEnabled: (v: boolean) => void;
  isAutoClassificationEnabled: boolean;
  setIsAutoClassificationEnabled: (v: boolean) => void;
  t: (key: keyof typeof translations['ar']) => string;
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    canExport: boolean;
  };
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

export function ERPProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('ar');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isAIEnabled, setIsAIEnabled] = useState(true);
  const [isAutoClassificationEnabled, setIsAutoClassificationEnabled] = useState(true);

  const permissions = {
    canCreate: true,
    canUpdate: true,
    canDelete: false,
    canExport: true,
  };

  const t = (key: any) => {
    const translationSet = translations[lang] as any;
    return translationSet[key] || key;
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  useEffect(() => {
    const direction = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = direction;
    document.documentElement.lang = lang;
    
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [lang, theme]);

  return (
    <ERPContext.Provider value={{ 
      lang, setLang, theme, toggleTheme, t, permissions, 
      isAIEnabled, setIsAIEnabled,
      isAutoClassificationEnabled, setIsAutoClassificationEnabled
    }}>
      {children}
    </ERPContext.Provider>
  );
}

export const useERP = () => {
  const context = useContext(ERPContext);
  if (!context) throw new Error('useERP must be used within ERPProvider');
  return context;
};
