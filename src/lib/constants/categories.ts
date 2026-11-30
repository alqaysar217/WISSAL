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
      { id: "inq-services", nameAr: "الخدمات المتاحة", nameEn: "Available Services", defaultPriority: "LOW", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "bank-accounts",
    nameAr: "الحسابات المصرفية",
    nameEn: "Bank Accounts",
    icon: "University",
    types: [
      { 
        id: "balance-issue", 
        nameAr: "مشكلة في الرصيد", 
        nameEn: "Balance Issue", 
        defaultPriority: "HIGH", 
        slaHours: 24, 
        fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] 
      },
      { id: "acc-update", nameAr: "تحديث بيانات الحساب", nameEn: "Update Info", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "acc-statement", nameAr: "طلب كشف حساب", nameEn: "Statement Request", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "acc-open", nameAr: "شروط فتح حساب", nameEn: "Open Account Info", defaultPriority: "LOW", slaHours: 24, fields: [] }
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
        nameAr: "تعذر الدخول / OTP", 
        nameEn: "Login / OTP Issue", 
        defaultPriority: "HIGH", 
        slaHours: 4, 
        fields: [{ id: "device", labelAr: "نوع الهاتف (مثلاً آيفون)", labelEn: "Phone Model", type: "text", required: true, sensitivity: "PUBLIC" }] 
      },
      { id: "app-bug", nameAr: "خطأ برمج في التطبيق", nameEn: "App Bug", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "app-reset", nameAr: "نسيان كلمة المرور", nameEn: "Reset Password", defaultPriority: "MEDIUM", slaHours: 12, fields: [] }
    ]
  },
  {
    id: "bindowal-pay",
    nameAr: "محفظة بن دول باي",
    nameEn: "Bin Dowal Pay",
    icon: "Wallet",
    types: [
      { 
        id: "pay-wallet-issue", 
        nameAr: "مشكلة في المحفظة", 
        nameEn: "Wallet Issue", 
        defaultPriority: "HIGH", 
        slaHours: 12, 
        fields: [{ id: "wallet-id", labelAr: "معرف المحفظة / الهاتف", labelEn: "Wallet ID", type: "text", required: true, sensitivity: "PRIVATE" }] 
      },
      { id: "pay-deposit", nameAr: "إيداع لم يظهر", nameEn: "Missing Deposit", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "ref", labelAr: "مرجع العملية", labelEn: "Ref", type: "text", required: true, sensitivity: "PRIVATE" }] }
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
        nameAr: "تأخر وصول حوالة", 
        nameEn: "Transfer Delay", 
        defaultPriority: "HIGH", 
        slaHours: 24, 
        fields: [{ id: "trans-ref", labelAr: "رقم مرجع الحوالة", labelEn: "Transfer Ref", type: "text", required: true, sensitivity: "PRIVATE" }] 
      },
      { id: "transfer-error", nameAr: "تحويل خاطئ", nameEn: "Wrong Transfer", defaultPriority: "HIGH", slaHours: 4, fields: [{ id: "trans-ref", labelAr: "رقم مرجع الحوالة", labelEn: "Transfer Ref", type: "text", required: true, sensitivity: "PRIVATE" }] }
    ]
  },
  {
    id: "bank-cards",
    nameAr: "البطاقات المصرفية",
    nameEn: "Bank Cards",
    icon: "CreditCard",
    types: [
      { 
        id: "card-issue", 
        nameAr: "مشكلة في البطاقة / الصراف", 
        nameEn: "Card / ATM Issue", 
        defaultPriority: "HIGH", 
        slaHours: 24, 
        fields: [{ id: "card-last-4", labelAr: "آخر 4 أرقام من البطاقة", labelEn: "Last 4 Digits", type: "text", required: true, sensitivity: "PRIVATE" }] 
      },
      { id: "card-lost", nameAr: "فقدان بطاقة", nameEn: "Lost Card", defaultPriority: "CRITICAL", slaHours: 1, fields: [] }
    ]
  },
  {
    id: "branches-services",
    nameAr: "الفروع والخدمات",
    nameEn: "Branches & Services",
    icon: "Building2",
    types: [
      { id: "branch-delay", nameAr: "تأخر الخدمة في الفرع", nameEn: "Service Delay", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "branch-name", labelAr: "اسم الفرع", labelEn: "Branch Name", type: "text", required: true, sensitivity: "PUBLIC" }] },
      { id: "branch-liquidity", nameAr: "عدم توفر سيولة", nameEn: "No Liquidity", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "branch-name", labelAr: "اسم الفرع", labelEn: "Branch Name", type: "text", required: true, sensitivity: "PUBLIC" }] }
    ]
  },
  {
    id: "employees",
    nameAr: "الموظفون والعاملون",
    nameEn: "Employees",
    icon: "Users",
    types: [
      { 
        id: "emp-complaint", 
        nameAr: "سوء تعامل موظف", 
        nameEn: "Staff Complaint", 
        defaultPriority: "MEDIUM", 
        slaHours: 72, 
        fields: [{ id: "target-name", labelAr: "اسم الموظف أو الفرع", labelEn: "Staff/Branch Name", type: "text", required: true, sensitivity: "PUBLIC" }] 
      }
    ]
  },
  {
    id: "financing",
    nameAr: "التمويل والقروض",
    nameEn: "Financing & Loans",
    icon: "FileSignature",
    types: [
      { 
        id: "fin-request", 
        nameAr: "استفسار / مشكلة تمويل", 
        nameEn: "Financing Issue", 
        defaultPriority: "MEDIUM", 
        slaHours: 48, 
        fields: [{ id: "contract-ref", labelAr: "رقم العقد / الطلب", labelEn: "Contract Ref", type: "text", required: false, sensitivity: "PRIVATE" }] 
      }
    ]
  },
  {
    id: "fees-commissions",
    nameAr: "الرسوم والعمولات",
    nameEn: "Fees & Commissions",
    icon: "BadgePercent",
    types: [
      { id: "fee- اعتراض", nameAr: "اعتراض على رسوم", nameEn: "Fee Dispute", defaultPriority: "MEDIUM", slaHours: 48, fields: [] }
    ]
  },
  {
    id: "security-privacy",
    nameAr: "الأمان والخصوصية",
    nameEn: "Security & Privacy",
    icon: "ShieldAlert",
    types: [
      { id: "fraud-report", nameAr: "إبلاغ عن احتيال / اختراق", nameEn: "Fraud / Breach Report", defaultPriority: "CRITICAL", slaHours: 1, fields: [] }
    ]
  },
  {
    id: "agents-service-points",
    nameAr: "الوكلاء ونقاط الخدمة",
    nameEn: "Agents & Service Points",
    icon: "MapPin",
    types: [
      { id: "agent-issue", nameAr: "مشكلة مع وكيل", nameEn: "Agent Issue", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "agent-id", labelAr: "معرف الوكيل / الموقع", labelEn: "Agent ID", type: "text", required: true, sensitivity: "PUBLIC" }] }
    ]
  }
];
