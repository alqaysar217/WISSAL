'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Language, translations } from '@/lib/translations';
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';

interface ERPContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isAIAutomationEnabled: boolean;
  setIsAIAutomationEnabled: (v: boolean) => void;
  isAIChatEnabled: boolean;
  setIsAIChatEnabled: (v: boolean) => void;
  t: (key: keyof typeof translations['ar']) => string;
  userProfile: any;
  isProfileLoading: boolean;
  dynamicDepartments: any[] | null;
  normalizeDept: (id: string) => string;
  getDeptName: (id: string) => string;
  hasPermission: (feature: string, action: 'v' | 'c' | 'u' | 'd') => boolean;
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
  
  const [lang, setLangState] = useState<Language>('ar');
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  
  // AI Settings (Now synced with Firestore)
  const [isAIAutomationEnabledLocal, setIsAIAutomationEnabledLocal] = useState(true);
  const [isAIChatEnabledLocal, setIsAIChatEnabledLocal] = useState(true);

  useEffect(() => {
    const savedLang = localStorage.getItem('wissal_erp_lang') as Language;
    const savedTheme = localStorage.getItem('wissal_erp_theme') as 'light' | 'dark';
    if (savedLang) setLangState(savedLang);
    if (savedTheme) setThemeState(savedTheme);
  }, []);

  const setLang = (newLang: Language) => {
    setLangState(newLang);
    localStorage.setItem('wissal_erp_lang', newLang);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setThemeState(newTheme);
    localStorage.setItem('wissal_erp_theme', newTheme);
  };

  useEffect(() => {
    if (!firestore || !user?.uid) return;
    const unsub = onSnapshot(doc(firestore, 'settings', 'system'), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setIsAIAutomationEnabledLocal(data.isAIAutomationEnabled ?? true);
        setIsAIChatEnabledLocal(data.isAIChatEnabled ?? true);
      }
    });
    return () => unsub();
  }, [firestore, user?.uid]);

  const updateSetting = async (key: string, value: boolean) => {
    if (!firestore || !user?.uid) return;
    await setDoc(doc(firestore, 'settings', 'system'), {
      [key]: value,
      updatedAt: serverTimestamp()
    }, { merge: true });
  };

  const setIsAIAutomationEnabled = (v: boolean) => updateSetting('isAIAutomationEnabled', v);
  const setIsAIChatEnabled = (v: boolean) => updateSetting('isAIChatEnabled', v);

  const profileRef = useMemoFirebase(() => 
    (user?.uid && firestore) ? doc(firestore, 'users', user.uid) : null
  , [user?.uid, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(profileRef);

  const deptsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || !userProfile || userProfile.role === 'CUSTOMER') return null;
    return collection(firestore, 'departments');
  }, [firestore, user?.uid, userProfile]);
  
  const { data: dynamicDepartments } = useCollection(deptsQuery);

  const normalizeDept = (id: string) => {
    if (!id) return '';
    const cleanId = id.toLowerCase().trim().replace(/-/g, '_');
    const legacyMap: Record<string, string> = {
      'cards': 'bank_cards',
      'bank_cards': 'bank_cards',
      'accounts': 'bank_accounts',
      'bank_accounts': 'bank_accounts',
      'app': 'banking_app',
      'banking_app': 'banking_app',
      'pay': 'bindowal_pay',
      'bindowal_pay': 'bindowal_pay',
      'finance': 'finance_fees',
      'finance_fees': 'finance_fees',
      'security': 'security_privacy',
      'security_privacy': 'security_privacy',
      'transfers': 'transfers',
      'customer_service': 'customer_service',
      'call_center': 'call_center'
    };
    return legacyMap[cleanId] || cleanId;
  };

  const getDeptName = (id: string) => {
    if (!id) return '';
    const normalized = normalizeDept(id);
    const dept = dynamicDepartments?.find(d => d.id === normalized || d.id === id);
    if (dept) {
      return lang === 'ar' ? dept.nameAr : dept.nameEn;
    }
    const translated = t(id as any);
    if (translated && translated !== id) return translated;
    return id;
  };

  /**
   * محرك فحص الصلاحيات الفعلي (Accuracy Component)
   * يفحص المصفوفة المخزنة في قاعدة البيانات لكل ميزة
   */
  const hasPermission = (feature: string, action: 'v' | 'c' | 'u' | 'd'): boolean => {
    if (userProfile?.isDeveloper) return true;
    if (!userProfile?.permissions) {
      // السماح بالرؤية الأساسية للموظفين إذا لم تكن المصفوفة معرفة بعد (تجنباً للتعطل الفوري)
      return userProfile?.role !== 'CUSTOMER';
    }
    return !!userProfile.permissions[`${feature}-${action}`];
  };

  const permissions = {
    canCreate: hasPermission('all_complaints', 'c'),
    canUpdate: hasPermission('all_complaints', 'u'),
    canDelete: hasPermission('all_complaints', 'd'),
    canExport: hasPermission('all_complaints', 'v') && (userProfile?.role === 'ADMIN' || userProfile?.role === 'MANAGER'),
  };

  const t = (key: any) => {
    const translationSet = translations[lang] as any;
    return translationSet[key] || key;
  };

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
      isAIAutomationEnabled: isAIAutomationEnabledLocal,
      setIsAIAutomationEnabled,
      isAIChatEnabled: isAIChatEnabledLocal,
      setIsAIChatEnabled,
      userProfile,
      isProfileLoading: isUserLoading || isProfileLoading,
      dynamicDepartments,
      normalizeDept,
      getDeptName,
      hasPermission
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
