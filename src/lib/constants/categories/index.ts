import { Category } from "../../types/wissal";
import { accountsCategory } from "./accounts";
import { bankingAppCategory } from "./banking-app";
import { bindowalPayCategory } from "./pay";
import { transfersCategory } from "./transfers";

// Category 5: Bank Cards
const cardsCategory: Category = {
  id: "bank-cards",
  nameAr: "البطاقات المصرفية",
  nameEn: "Bank Cards",
  icon: "CreditCard",
  types: [
    { id: "card-lost", nameAr: "فقدان البطاقة", nameEn: "Lost Card", defaultPriority: "CRITICAL", slaHours: 1, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "card-block", nameAr: "مشكلة في إيقاف البطاقة", nameEn: "Blocking Issue", defaultPriority: "CRITICAL", slaHours: 1, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "card-issuance", nameAr: "مشكلة أو تأخر إصدار البطاقة", nameEn: "Issuance Delay", defaultPriority: "MEDIUM", slaHours: 72, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "card-not-working", nameAr: "البطاقة لا تعمل", nameEn: "Card Not Working", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "card-atm-issue", nameAr: "مشكلة في السحب من الصراف الآلي", nameEn: "ATM Issue", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "card-deduction-err", nameAr: "خصم مبلغ دون خروج نقد أو شراء", nameEn: "Deduction Error", defaultPriority: "CRITICAL", slaHours: 12, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "card-pin-issue", nameAr: "مشكلة في الرقم السري PIN", nameEn: "PIN Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "card-unknown-tx", nameAr: "عملية غير معروفة باستخدام البطاقة", nameEn: "Unauthorized Transaction", defaultPriority: "CRITICAL", slaHours: 8, fields: [{ id: "card-num", labelAr: "رقم البطاقة", labelEn: "Card Number", type: "text", required: true, sensitivity: "PRIVATE" }] }
  ]
};

// Category 6 & 11: Branches & Service Points
const servicePointsCategory: Category = {
  id: "branches-agents",
  nameAr: "الفروع والخدمات",
  nameEn: "Branches & Services",
  icon: "Building2",
  types: [
    { id: "svc-delay", nameAr: "تأخر تقديم الخدمة", nameEn: "Service Delay", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "svc-liquidity", nameAr: "عدم توفر سيولة", nameEn: "No Liquidity", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "svc-hours", nameAr: "عدم الالتزام بأوقات العمل", nameEn: "Working Hours", defaultPriority: "LOW", slaHours: 48, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "svc-manager", nameAr: "شكوى على مدير فرع أو مسؤول", nameEn: "Manager Complaint", defaultPriority: "MEDIUM", slaHours: 72, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "svc-refusal", nameAr: "رفض تقديم الخدمة للعميل", nameEn: "Service Refusal", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "svc-no-receipt", nameAr: "عدم تسليم إيصال العملية", nameEn: "No Receipt", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] }
  ]
};

// Category 7: Employees
const employeesCategory: Category = {
  id: "employees",
  nameAr: "الموظفون والعاملون",
  nameEn: "Employees",
  icon: "Users",
  types: [
    { id: "emp-treatment", nameAr: "سوء تعامل أو عدم احترام", nameEn: "Poor Treatment", defaultPriority: "MEDIUM", slaHours: 72, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "emp-assist", nameAr: "عدم تقديم المساعدة المطلوبة", nameEn: "No Assistance", defaultPriority: "LOW", slaHours: 72, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "emp-wrong-info", nameAr: "تقديم معلومات خاطئة للعميل", nameEn: "Wrong Information", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "emp-delay", nameAr: "تأخر متعمد في إنجاز المعاملة", nameEn: "Deliberate Delay", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
    { id: "emp-privacy", nameAr: "إفشاء معلومات العميل", nameEn: "Privacy Breach", defaultPriority: "CRITICAL", slaHours: 12, fields: [{ id: "target-name", labelAr: "اسم الفرع أو الموظف", labelEn: "Branch or Staff Name", type: "text", required: true, sensitivity: "PUBLIC" }] }
  ]
};

// Category 8 & 9: Finance, Fees & Commissions
const financeFeesCategory: Category = {
  id: "finance-fees",
  nameAr: "التمويل والقروض",
  nameEn: "Finance & Loans",
  icon: "BadgePercent",
  types: [
    { id: "fin-disbursement", nameAr: "تأخر صرف مبلغ التمويل", nameEn: "Disbursement Delay", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "contract-ref", labelAr: "رقم العقد / الطلب", labelEn: "Contract Reference", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "fin-payment", nameAr: "مشكلة في تسجيل سداد قسط", nameEn: "Payment Record Issue", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "contract-ref", labelAr: "رقم العقد / الطلب", labelEn: "Contract Reference", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "fin-balance", nameAr: "خطأ في الرصيد المتبقي للتمويل", nameEn: "Balance Error", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "contract-ref", labelAr: "رقم العقد / الطلب", labelEn: "Contract Reference", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "fee-unexpected", nameAr: "خصم رسوم غير متوقعة أو مكررة", nameEn: "Unexpected Fees", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "fee-dispute", nameAr: "اعتراض على عمولة أو رسوم خدمة", nameEn: "Fee Dispute", defaultPriority: "LOW", slaHours: 72, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] }
  ]
};

// Category 10: Security & Privacy
const securityCategory: Category = {
  id: "security-privacy",
  nameAr: "الأمان والخصوصية",
  nameEn: "Security & Privacy",
  icon: "ShieldAlert",
  types: [
    { id: "sec-fraud", nameAr: "اشتباه في عملية احتيال أو اختراق", nameEn: "Fraud Suspicion", defaultPriority: "CRITICAL", slaHours: 1, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "sec-unauthorized", nameAr: "استخدام الحساب دون علم صاحبه", nameEn: "Unauthorized Use", defaultPriority: "CRITICAL", slaHours: 1, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "sec-impersonation", nameAr: "اشتباه في انتحال شخصية العميل", nameEn: "Impersonation", defaultPriority: "CRITICAL", slaHours: 1, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "sec-data-conf", nameAr: "مشكلة في سرية البيانات المصرفية", nameEn: "Data Confidentiality", defaultPriority: "CRITICAL", slaHours: 4, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] }
  ]
};

export const COMPLAINT_CATEGORIES: Category[] = [
  accountsCategory,
  bankingAppCategory,
  bindowalPayCategory,
  transfersCategory,
  cardsCategory,
  servicePointsCategory,
  employeesCategory,
  financeFeesCategory,
  securityCategory,
  {
    id: "general-inquiry",
    nameAr: "الاستفسارات العامة",
    nameEn: "General Inquiries",
    icon: "HelpCircle",
    types: [
      { id: "inq-other", nameAr: "استفسار عام", nameEn: "General Inquiry", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "inq-loc", nameAr: "مواقع الفروع وأوقات الدوام", nameEn: "Locations & Hours", defaultPriority: "LOW", slaHours: 24, fields: [{ id: "target-name", labelAr: "اسم الفرع", labelEn: "Branch Name", type: "text", required: false, sensitivity: "PUBLIC" }] }
    ]
  }
];