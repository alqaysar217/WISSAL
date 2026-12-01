'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '@/lib/translations';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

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
  userProfile: any;
  isProfileLoading: boolean;
  permissions: {
    canCreate: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    canExport: boolean;
  };
}

const ERPContext = createContext<ERPContextType | undefined>(undefined);

export function ERPProvider({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  
  const [lang, setLang] = useState<Language>('ar');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isAIEnabled, setIsAIEnabled] = useState(true);
  const [isAutoClassificationEnabled, setIsAutoClassificationEnabled] = useState(true);

  // جلب ملف المستخدم الحقيقي من Firestore
  const profileRef = useMemoFirebase(() => 
    (user?.uid && firestore) ? doc(firestore, 'users', user.uid) : null
  , [user?.uid, firestore]);
  
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(profileRef);

  // الصلاحيات تعتمد الآن على وجود ملف مستخدم صالح ودور غير 'CUSTOMER'
  // المطور (isDeveloper) يحصل على كافة الصلاحيات تلقائياً
  const isDev = !!userProfile?.isDeveloper;

  const permissions = {
    canCreate: isDev || (!!userProfile && userProfile.role !== 'CUSTOMER'),
    canUpdate: isDev || (!!userProfile && userProfile.role !== 'CUSTOMER'),
    canDelete: isDev, // الحذف النهائي مسموح فقط للمطور
    canExport: isDev || (!!userProfile && (userProfile.role === 'ADMIN' || userProfile.role === 'MANAGER')),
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
      isAutoClassificationEnabled, setIsAutoClassificationEnabled,
      userProfile,
      isProfileLoading: isUserLoading || isProfileLoading
    }}>
      {children}
    </ERPContext.Provider>
  );
}

export const useERP = () => {
  const context = useContext(ERPContext);
  if (context === undefined) throw new Error('useERP must be used within ERPProvider');
  return context;
};