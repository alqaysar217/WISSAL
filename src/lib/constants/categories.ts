import { Category } from "../types/wissal";

export const COMPLAINT_CATEGORIES: Category[] = [
  {
    id: "bank-accounts",
    nameAr: "الحسابات المصرفية",
    nameEn: "Bank Accounts",
    icon: "University",
    types: [
      {
        id: "open-account",
        nameAr: "فتح حساب",
        nameEn: "Opening Account",
        defaultPriority: "MEDIUM",
        slaHours: 48,
        fields: [
          {
            id: "account-type",
            labelAr: "نوع الحساب",
            labelEn: "Account Type",
            type: "select",
            required: true,
            sensitivity: "PUBLIC",
            options: [
              { labelAr: "جاري", labelEn: "Current", value: "current" },
              { labelAr: "توفير", labelEn: "Savings", value: "savings" }
            ]
          }
        ]
      },
      {
        id: "balance-issue",
        nameAr: "مشكلة رصيد",
        nameEn: "Balance Issue",
        defaultPriority: "HIGH",
        slaHours: 24,
        fields: [
          {
            id: "account-number",
            labelAr: "رقم الحساب",
            labelEn: "Account Number",
            type: "text",
            required: true,
            sensitivity: "SENSITIVE"
          }
        ]
      }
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
        slaHours: 12,
        fields: [
          {
            id: "device-type",
            labelAr: "نوع الجهاز",
            labelEn: "Device Type",
            type: "text",
            required: true,
            sensitivity: "PUBLIC"
          },
          {
            id: "os-version",
            labelAr: "إصدار نظام التشغيل",
            labelEn: "OS Version",
            type: "text",
            required: false,
            sensitivity: "PUBLIC"
          }
        ]
      }
    ]
  },
  {
    id: "transfers",
    nameAr: "الحوالات والتحويلات",
    nameEn: "Transfers",
    icon: "ArrowLeftRight",
    types: [
      {
        id: "delayed-transfer",
        nameAr: "تأخر وصول حوالة",
        nameEn: "Delayed Transfer",
        defaultPriority: "HIGH",
        slaHours: 24,
        fields: [
          {
            id: "transfer-ref",
            labelAr: "مرجع الحوالة",
            labelEn: "Transfer Reference",
            type: "text",
            required: true,
            sensitivity: "SENSITIVE"
          }
        ]
      }
    ]
  },
  {
    id: "security",
    nameAr: "الأمان والخصوصية",
    nameEn: "Security & Privacy",
    icon: "ShieldAlert",
    types: [
      {
        id: "unauthorized-transaction",
        nameAr: "عملية غير مصرح بها",
        nameEn: "Unauthorized Transaction",
        defaultPriority: "CRITICAL",
        slaHours: 4,
        fields: [
          {
            id: "transaction-details",
            labelAr: "تفاصيل العملية",
            labelEn: "Transaction Details",
            type: "textarea",
            required: true,
            sensitivity: "SENSITIVE"
          }
        ]
      }
    ]
  }
];
