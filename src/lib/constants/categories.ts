import { Category } from "../types/wissal";

export const COMPLAINT_CATEGORIES: Category[] = [
  {
    id: "general-inquiry",
    nameAr: "الاستفسارات العامة",
    nameEn: "General Inquiries",
    icon: "HelpCircle",
    types: [
      { id: "other-inq", nameAr: "استفسار عام", nameEn: "General Inquiry", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-locations", nameAr: "مواقع الفروع", nameEn: "Branch Locations", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-hours", nameAr: "أوقات الدوام", nameEn: "Working Hours", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-services", nameAr: "الخدمات", nameEn: "Services", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-terms", nameAr: "شروط وأنواع الحسابات", nameEn: "Account Terms", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-app", nameAr: "تطبيق البنك", nameEn: "Banking App Info", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-pay", nameAr: "بن دول باي", nameEn: "Bin Dowal Pay Info", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-transfers", nameAr: "الحوالات", nameEn: "Transfers Info", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-cards", nameAr: "البطاقات", nameEn: "Cards Info", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-fin", nameAr: "التمويل", nameEn: "Financing Info", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-fees", nameAr: "الرسوم", nameEn: "Fees Info", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-new", nameAr: "الخدمات الجديدة", nameEn: "New Services Info", defaultPriority: "LOW", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "banking-app",
    nameAr: "تطبيق البنك",
    nameEn: "Banking Application",
    icon: "Smartphone",
    types: [
      { 
        id: "login-issue", 
        nameAr: "تعذر الدخول", 
        nameEn: "Login Issue", 
        defaultPriority: "HIGH", 
        slaHours: 4, 
        fields: [
          { id: "device-type", labelAr: "نوع الجهاز (مثلاً آيفون 13)", labelEn: "Device Model", type: "text", required: true, sensitivity: "PUBLIC" },
          { id: "os-version", labelAr: "إصدار نظام التشغيل", labelEn: "OS Version", type: "text", required: false, sensitivity: "PUBLIC" }
        ] 
      },
      { id: "reset-password", nameAr: "نسيان/إعادة تعيين كلمة المرور", nameEn: "Reset Password", defaultPriority: "HIGH", slaHours: 4, fields: [] },
      { id: "otp-issue", nameAr: "مشكلة في رمز التحقق OTP", nameEn: "OTP Issue", defaultPriority: "HIGH", slaHours: 2, fields: [] },
      { id: "app-crash", nameAr: "توقف التطبيق", nameEn: "App Crash/Stop", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "bank-cards",
    nameAr: "البطاقات المصرفية",
    nameEn: "Bank Cards",
    icon: "CreditCard",
    types: [
      { 
        id: "card-lost", 
        nameAr: "فقدان البطاقة", 
        nameEn: "Lost Card", 
        defaultPriority: "CRITICAL", 
        slaHours: 1, 
        fields: [
          { id: "card-last-4", labelAr: "آخر 4 أرقام من البطاقة (إن وجدت)", labelEn: "Last 4 Digits", type: "text", required: false, sensitivity: "PRIVATE" }
        ] 
      },
      { id: "card-pin", nameAr: "نسيان/إعادة تعيين PIN", nameEn: "PIN Forgot/Reset", defaultPriority: "HIGH", slaHours: 12, fields: [] },
      { id: "atm-issue", nameAr: "مشكلة صراف", nameEn: "ATM Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "transfers",
    nameAr: "الحوالات والتحويلات",
    nameEn: "Transfers",
    icon: "ArrowLeftRight",
    types: [
      { 
        id: "transfer-delay", 
        nameAr: "تأخر/عدم وصول حوالة", 
        nameEn: "Delay/Not Arrived", 
        defaultPriority: "HIGH", 
        slaHours: 24, 
        fields: [
          { id: "ref-number", labelAr: "رقم مرجع الحوالة", labelEn: "Transfer Ref", type: "text", required: true, sensitivity: "PRIVATE" },
          { id: "amount", labelAr: "مبلغ الحوالة", labelEn: "Amount", type: "number", required: true, sensitivity: "PRIVATE" }
        ] 
      },
      { id: "wrong-recipient", nameAr: "استلام من غير المستفيد", nameEn: "Wrong Recipient Receipt", defaultPriority: "CRITICAL", slaHours: 12, fields: [] }
    ]
  },
  {
    id: "employees",
    nameAr: "الموظفون والعاملون",
    nameEn: "Employees",
    icon: "Users",
    types: [
      { 
        id: "emp-behavior", 
        nameAr: "سوء تعامل موظف", 
        nameEn: "Bad Behavior", 
        defaultPriority: "HIGH", 
        slaHours: 72, 
        fields: [
          { id: "emp-name", labelAr: "اسم الموظف أو الفرع", labelEn: "Employee/Branch Name", type: "text", required: true, sensitivity: "PUBLIC" }
        ] 
      }
    ]
  },
  {
    id: "bank-accounts",
    nameAr: "الحسابات المصرفية",
    nameEn: "Bank Accounts",
    icon: "University",
    types: [
      { id: "balance-issue", nameAr: "مشكلة رصيد", nameEn: "Balance Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "statement", nameAr: "كشف حساب", nameEn: "Account Statement", defaultPriority: "LOW", slaHours: 24, fields: [] }
    ]
  }
];