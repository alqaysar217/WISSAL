
'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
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
  allRealDepts: any[];
  normalizeDept: (id: string) => string;
  getDeptName: (id: string) => string;
  hasPermission: (feature: string, action: 'v' | 'c' | 'u' | 'd') => boolean;
  isControlCenter: boolean;
  userDept: string;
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

  const profileRef = useMemoFirebase(() => 
    (user?.uid && firestore) ? doc(firestore, 'users', user.uid) : null
  , [user?.uid, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc(profileRef);

  const deptsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || !userProfile || userProfile.role === 'CUSTOMER') return null;
    return collection(firestore, 'departments');
  }, [firestore, user?.uid, userProfile]);
  
  const { data: dynamicDepartments } = useCollection(deptsQuery);

  const allRealDepts = useMemo(() => {
    const system = [
      { id: 'customer_service', nameAr: 'إدارة خدمة العملاء', nameEn: 'Customer Service Management' }
    ];
    const dynamic = dynamicDepartments || [];
    const merged = new Map();
    system.forEach(s => merged.set(s.id, s));
    dynamic.forEach(d => merged.set(d.id, d));
    return Array.from(merged.values());
  }, [dynamicDepartments]);

  const normalizeDept = (id: string) => {
    if (!id) return '';
    const cleanId = id.trim();
    if (cleanId === 'call_center') return 'customer_service';
    return cleanId; 
  };

  const userDept = useMemo(() => normalizeDept(userProfile?.department || ''), [userProfile]);

  const isControlCenter = useMemo(() => {
    if (!userProfile) return false;
    const role = userProfile.role;
    const dept = userDept;
    // تم توحيد رتبة المانجر (رئيس القسم) ضمن مركز التحكم لضمان صلاحيات الاستعراض
    return role === 'ADMIN' || 
           role === 'TOP_MANAGEMENT' || 
           role === 'MANAGER' ||
           dept === 'customer_service' || 
           !!userProfile.isDeveloper;
  }, [userProfile, userDept]);

  const getDeptName = (id: string) => {
    if (!id) return '';
    const normalizedId = normalizeDept(id);
    const dept = allRealDepts.find(d => d.id === normalizedId);
    if (dept) return lang === 'ar' ? dept.nameAr : dept.nameEn;
    return t(normalizedId as any) || id;
  };

  const hasPermission = (feature: string, action: 'v' | 'c' | 'u' | 'd'): boolean => {
    if (userProfile?.isDeveloper) return true;
    if (!userProfile?.permissions) return false;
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
      setIsAIAutomationEnabled: (v) => updateSetting('isAIAutomationEnabled', v),
      isAIChatEnabled: isAIChatEnabledLocal,
      setIsAIChatEnabled: (v) => updateSetting('isAIChatEnabled', v),
      userProfile,
      isProfileLoading: isUserLoading || isProfileLoading,
      dynamicDepartments,
      allRealDepts,
      normalizeDept,
      getDeptName,
      hasPermission,
      isControlCenter,
      userDept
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
