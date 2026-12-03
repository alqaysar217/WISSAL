'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '@/lib/translations';
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection } from 'firebase/firestore';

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
  dynamicDepartments: any[] | null;
  normalizeDept: (id: string) => string;
  getDeptName: (id: string) => string;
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

  // جلب ملف المستخدم
  const profileRef = useMemoFirebase(() => 
    (user?.uid && firestore) ? doc(firestore, 'users', user.uid) : null
  , [user?.uid, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(profileRef);

  // جلب الأقسام الديناميكية لضمان المزامنة في كل النظام
  const deptsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: dynamicDepartments } = useCollection(deptsQuery);

  /**
   * دالة توحيد المعرفات (Normalization)
   * تضمن أن 'cards' و 'bank-cards' و 'البطاقات' كلها تؤدي لنفس النتيجة برمجياً
   */
  const normalizeDept = (id: string) => {
    if (!id) return '';
    const cleanId = id.toLowerCase().trim().replace(/_/g, '-');
    
    // خريطة التحويل للقيم القديمة أو المضافة حديثاً لضمان الأمان
    const legacyMap: Record<string, string> = {
      'cards': 'bank-cards',
      'accounts': 'bank-accounts',
      'app': 'banking-app',
      'pay': 'bindowal-pay',
      'finance': 'finance-fees',
      'security': 'security-privacy',
      'transfers': 'transfers',
      // توحيد مسميات الإدارة (Gatekeepers)
      'customer-service': 'customer_service',
      'call-center': 'call_center',
      'services': 'customer_service'
    };
    
    return legacyMap[cleanId] || id; // Return original if no match
  };

  /**
   * دالة جلب اسم القسم المترجم
   */
  const getDeptName = (id: string) => {
    if (!id) return '';
    const normalized = normalizeDept(id);
    const dept = dynamicDepartments?.find(d => d.id === normalized || d.id === id);
    if (dept) {
      return lang === 'ar' ? dept.nameAr : dept.nameEn;
    }
    // Fallback to translation set or original
    const translated = t(id as any);
    if (translated && translated !== id) return translated;
    return id;
  };

  const isDev = !!userProfile?.isDeveloper;
  const permissions = {
    canCreate: isDev || (!!userProfile && userProfile.role !== 'CUSTOMER'),
    canUpdate: isDev || (!!userProfile && userProfile.role !== 'CUSTOMER'),
    canDelete: isDev,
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
      isProfileLoading: isUserLoading || isProfileLoading,
      dynamicDepartments,
      normalizeDept,
      getDeptName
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
