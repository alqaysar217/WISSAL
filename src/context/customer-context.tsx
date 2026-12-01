'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '@/lib/translations';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

interface CustomerContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: 'light' | 'dark' | 'auto';
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
  t: (key: keyof typeof translations['ar']) => string;
  userProfile: any;
  isProfileLoading: boolean;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const [lang, setLang] = useState<Language>('ar');
  const [theme, setThemeState] = useState<'light' | 'dark' | 'auto'>('light');

  // Load preferences from localStorage on mount
  useEffect(() => {
    const savedLang = localStorage.getItem('wissal_lang') as Language;
    const savedTheme = localStorage.getItem('wissal_theme') as any;
    if (savedLang) setLang(savedLang);
    if (savedTheme) setThemeState(savedTheme);
  }, []);

  const setTheme = (newTheme: 'light' | 'dark' | 'auto') => {
    setThemeState(newTheme);
    localStorage.setItem('wissal_theme', newTheme);
  };

  const setLanguage = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('wissal_lang', newLang);
  };

  // Fetch real user profile
  const profileRef = useMemoFirebase(() => 
    (user?.uid && firestore) ? doc(firestore, 'users', user.uid) : null
  , [user?.uid, firestore]);
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(profileRef);

  const t = (key: any) => {
    const translationSet = translations[lang] as any;
    return translationSet[key] || key;
  };

  useEffect(() => {
    const direction = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = direction;
    document.documentElement.lang = lang;
    
    const applyTheme = (mode: string) => {
      if (mode === 'dark') document.documentElement.classList.add('dark');
      else if (mode === 'light') document.documentElement.classList.remove('dark');
      else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
      }
    };

    applyTheme(theme);
  }, [lang, theme]);

  return (
    <CustomerContext.Provider value={{ 
      lang, setLang: setLanguage, theme, setTheme, t, 
      userProfile,
      isProfileLoading: isUserLoading || isProfileLoading
    }}>
      {children}
    </CustomerContext.Provider>
  );
}

export const useCustomer = () => {
  const context = useContext(CustomerContext);
  if (context === undefined) throw new Error('useCustomer must be used within CustomerProvider');
  return context;
};
