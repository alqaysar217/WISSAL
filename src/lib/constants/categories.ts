import { Category } from "../types/wissal";

export const COMPLAINT_CATEGORIES: Category[] = [
  {
    id: "bank-accounts",
    nameAr: "الحسابات المصرفية",
    nameEn: "Bank Accounts",
    icon: "University",
    types: [
      { id: "open-account", nameAr: "فتح حساب", nameEn: "Opening Account", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "edit-info", nameAr: "تعديل بيانات", nameEn: "Edit Information", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "status-inquiry", nameAr: "استفسار عن حالة", nameEn: "Status Inquiry", defaultPriority: "LOW", slaHours: 12, fields: [] },
      { id: "balance-issue", nameAr: "مشكلة رصيد", nameEn: "Balance Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "unknown-debit", nameAr: "خصم مجهول", nameEn: "Unknown Debit", defaultPriority: "CRITICAL", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "banking-app",
    nameAr: "تطبيق البنك",
    nameEn: "Banking Application",
    icon: "Smartphone",
    types: [
      { id: "login-issue", nameAr: "تعذر الدخول", nameEn: "Login Issue", defaultPriority: "HIGH", slaHours: 12, fields: [] },
      { id: "otp-issue", nameAr: "مشكلة في رمز التحقق OTP", nameEn: "OTP Issue", defaultPriority: "HIGH", slaHours: 4, fields: [] },
      { id: "crash", nameAr: "توقف التطبيق", nameEn: "App Crash", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "bin-dowal-pay",
    nameAr: "محفظة بن دول باي",
    nameEn: "Bin Dowal Pay",
    icon: "Wallet",
    types: [
      { id: "p2p-transfer", nameAr: "تحويل لمحفظة", nameEn: "P2P Transfer", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "bill-pay", nameAr: "دفع فواتير", nameEn: "Bill Payment", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "wallet-activation", nameAr: "تفعيل المحفظة", nameEn: "Wallet Activation", defaultPriority: "LOW", slaHours: 48, fields: [] }
    ]
  },
  {
    id: "transfers",
    nameAr: "الحوالات والتحويلات",
    nameEn: "Transfers",
    icon: "ArrowLeftRight",
    types: [
      { id: "delayed-transfer", nameAr: "تأخر وصول حوالة", nameEn: "Delayed Transfer", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "wrong-recipient", nameAr: "استلام من غير المستفيد", nameEn: "Wrong Recipient", defaultPriority: "CRITICAL", slaHours: 24, fields: [] },
      { id: "cancel-transfer", nameAr: "إلغاء حوالة", nameEn: "Cancel Transfer", defaultPriority: "MEDIUM", slaHours: 12, fields: [] }
    ]
  },
  {
    id: "bank-cards",
    nameAr: "البطاقات المصرفية",
    nameEn: "Bank Cards",
    icon: "CreditCard",
    types: [
      { id: "lost-card", nameAr: "فقدان بطاقة", nameEn: "Lost Card", defaultPriority: "CRITICAL", slaHours: 1, fields: [] },
      { id: "pin-reset", nameAr: "نسيان الرقم السري PIN", nameEn: "PIN Reset", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "atm-issue", nameAr: "مشكلة صراف آلي", nameEn: "ATM Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "branches",
    nameAr: "الفروع والخدمات",
    nameEn: "Branches & Services",
    icon: "Building2",
    types: [
      { id: "bad-service", nameAr: "سوء تنظيم/تأخر", nameEn: "Bad Organization/Delay", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "liquidity", nameAr: "عدم توفر سيولة", nameEn: "No Liquidity", defaultPriority: "HIGH", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "employees",
    nameAr: "الموظفون والعاملون",
    nameEn: "Employees",
    icon: "Users",
    types: [
      { id: "misconduct", nameAr: "سوء تعامل/عدم احترام", nameEn: "Bad Treatment", defaultPriority: "HIGH", slaHours: 72, fields: [] },
      { id: "illegal-fees", nameAr: "طلب رسوم غير مستحقة", nameEn: "Illegal Fees Request", defaultPriority: "CRITICAL", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "financing",
    nameAr: "التمويل والقروض",
    nameEn: "Financing & Loans",
    icon: "HandCoins",
    types: [
      { id: "loan-request", nameAr: "طلب تمويل جديد", nameEn: "Financing Request", defaultPriority: "MEDIUM", slaHours: 120, fields: [] },
      { id: "installments", nameAr: "اعتراض على أقساط", nameEn: "Installments Objection", defaultPriority: "MEDIUM", slaHours: 48, fields: [] }
    ]
  },
  {
    id: "fees",
    nameAr: "الرسوم والعمولات",
    nameEn: "Fees & Commissions",
    icon: "Percent",
    types: [
      { id: "unexpected-fees", nameAr: "رسوم غير متوقعة", nameEn: "Unexpected Fees", defaultPriority: "LOW", slaHours: 48, fields: [] },
      { id: "duplicate-fees", nameAr: "رسوم مكررة", nameEn: "Duplicate Fees", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "security-privacy",
    nameAr: "الأمان والخصوصية",
    nameEn: "Security & Privacy",
    icon: "ShieldAlert",
    types: [
      { id: "fraud", nameAr: "احتيال/اختراق", nameEn: "Fraud/Hacking", defaultPriority: "CRITICAL", slaHours: 2, fields: [] },
      { id: "unauthorized", nameAr: "عملية غير مصرح بها", nameEn: "Unauthorized Transaction", defaultPriority: "CRITICAL", slaHours: 4, fields: [] }
    ]
  },
  {
    id: "agents",
    nameAr: "الوكلاء ونقاط الخدمة",
    nameEn: "Agents & Service Points",
    icon: "Store",
    types: [
      { id: "agent-liquidity", nameAr: "عدم توفر سيولة لدى الوكيل", nameEn: "Agent No Liquidity", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "agent-fees", nameAr: "عمولة غير معلنة لدى الوكيل", nameEn: "Hidden Agent Fees", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "general-inquiry",
    nameAr: "الاستفسارات العامة",
    nameEn: "General Inquiries",
    icon: "HelpCircle",
    types: [
      { id: "locations", nameAr: "مواقع الفروع وأوقات الدوام", nameEn: "Branch Locations & Times", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "services-info", nameAr: "شروط وأنواع الحسابات", nameEn: "Account Terms & Info", defaultPriority: "LOW", slaHours: 24, fields: [] }
    ]
  }
];
