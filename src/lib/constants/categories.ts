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
      { id: "phone-id-update", nameAr: "تحديث هاتف أو هوية", nameEn: "Phone/ID Update", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "stop-unfreeze", nameAr: "إيقاف/رفع إيقاف/تجميد/إعادة تفعيل", nameEn: "Stop/Unfreeze/Activate", defaultPriority: "HIGH", slaHours: 12, fields: [] },
      { id: "status-inquiry", nameAr: "الاستفسار عن الحالة", nameEn: "Status Inquiry", defaultPriority: "LOW", slaHours: 12, fields: [] },
      { id: "balance-issue", nameAr: "مشكلة رصيد", nameEn: "Balance Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "unknown-debit", nameAr: "خصم مجهول", nameEn: "Unknown Debit", defaultPriority: "CRITICAL", slaHours: 24, fields: [] },
      { id: "missing-deposit", nameAr: "إيداع لم يظهر", nameEn: "Missing Deposit", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "statement", nameAr: "كشف حساب", nameEn: "Account Statement", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "opening-terms", nameAr: "شروط فتح", nameEn: "Opening Terms", defaultPriority: "LOW", slaHours: 48, fields: [] },
      { id: "closing", nameAr: "إغلاق", nameEn: "Closing", defaultPriority: "MEDIUM", slaHours: 72, fields: [] },
      { id: "owner-data", nameAr: "بيانات صاحب الحساب", nameEn: "Account Owner Data", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "other-account", nameAr: "أخرى - حسابات", nameEn: "Other - Accounts", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "banking-app",
    nameAr: "تطبيق البنك",
    nameEn: "Banking Application",
    icon: "Smartphone",
    types: [
      { id: "reset-password", nameAr: "نسيان/إعادة تعيين كلمة المرور", nameEn: "Reset Password", defaultPriority: "HIGH", slaHours: 4, fields: [] },
      { id: "forgot-username", nameAr: "نسيان اسم المستخدم", nameEn: "Forgot Username", defaultPriority: "HIGH", slaHours: 4, fields: [] },
      { id: "login-issue", nameAr: "تعذر الدخول", nameEn: "Login Issue", defaultPriority: "HIGH", slaHours: 4, fields: [] },
      { id: "otp-issue", nameAr: "مشكلة في رمز التحقق OTP", nameEn: "OTP Issue", defaultPriority: "HIGH", slaHours: 2, fields: [] },
      { id: "change-phone", nameAr: "تغيير الهاتف", nameEn: "Change Phone Number", defaultPriority: "HIGH", slaHours: 12, fields: [] },
      { id: "activation", nameAr: "التفعيل", nameEn: "App Activation", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "app-crash", nameAr: "توقف التطبيق", nameEn: "App Crash/Stop", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "update", nameAr: "التحديث", nameEn: "App Update", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "missing-data", nameAr: "عدم ظهور الرصيد أو العمليات", nameEn: "Missing Balance/Transactions", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "transfers-issue", nameAr: "التحويلات", nameEn: "In-App Transfers Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "notifications-issue", nameAr: "الإشعارات", nameEn: "In-App Notifications Issue", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "reactivate-access", nameAr: "إلغاء/إعادة تفعيل الدخول", nameEn: "Cancel/Reactivate Access", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "other-app", nameAr: "أخرى - تطبيق", nameEn: "Other - App", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "bin-dowal-pay",
    nameAr: "محفظة بن دول باي",
    nameEn: "Bin Dowal Pay",
    icon: "Wallet",
    types: [
      { id: "wallet-pin", nameAr: "كلمة المرور والرقم السري", nameEn: "PIN/Password Issue", defaultPriority: "HIGH", slaHours: 4, fields: [] },
      { id: "wallet-login", nameAr: "اسم المستخدم والدخول وOTP", nameEn: "Login/OTP Issue", defaultPriority: "HIGH", slaHours: 4, fields: [] },
      { id: "wallet-phone", nameAr: "تغيير الهاتف", nameEn: "Change Wallet Phone", defaultPriority: "HIGH", slaHours: 12, fields: [] },
      { id: "wallet-freeze", nameAr: "التفعيل والتجميد", nameEn: "Activation/Freeze", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "wallet-cash", nameAr: "الإيداع والسحب", nameEn: "Deposit/Withdrawal Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "debit-no-exec", nameAr: "خصم دون تنفيذ", nameEn: "Debit without Execution", defaultPriority: "CRITICAL", slaHours: 24, fields: [] },
      { id: "wallet-transfer-fail", nameAr: "حوالة لم تصل", nameEn: "Transfer Not Received", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "wallet-balance-err", nameAr: "عدم تطابق الرصيد", nameEn: "Balance Mismatch", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "wallet-bills", nameAr: "دفع الفواتير", nameEn: "Bill Payment Issue", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "wallet-p2p", nameAr: "التحويل لمحفظة", nameEn: "P2P Transfer Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "wallet-cancel-tx", nameAr: "إلغاء عملية", nameEn: "Cancel Transaction", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "other-wallet", nameAr: "أخرى - محفظة", nameEn: "Other - Wallet", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "transfers",
    nameAr: "الحوالات والتحويلات",
    nameEn: "Transfers",
    icon: "ArrowLeftRight",
    types: [
      { id: "transfer-delay", nameAr: "تأخر/عدم وصول", nameEn: "Delay/Not Arrived", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "wrong-recipient", nameAr: "استلام من غير المستفيد", nameEn: "Wrong Recipient Receipt", defaultPriority: "CRITICAL", slaHours: 12, fields: [] },
      { id: "not-entitled", nameAr: "صرف لغير المستحق", nameEn: "Paid to Non-Entitled", defaultPriority: "CRITICAL", slaHours: 12, fields: [] },
      { id: "data-mismatch", nameAr: "اختلاف الاسم أو البيانات", nameEn: "Data/Name Mismatch", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "debit-not-paid", nameAr: "خصم دون تنفيذ", nameEn: "Debit without Execution", defaultPriority: "CRITICAL", slaHours: 24, fields: [] },
      { id: "wrong-transfer", nameAr: "تحويل خاطئ", nameEn: "Wrong Transfer", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "transfer-cancel", nameAr: "إلغاء", nameEn: "Cancellation", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
      { id: "transfer-status", nameAr: "الاستعلام عن الحالة", nameEn: "Status Inquiry", defaultPriority: "LOW", slaHours: 12, fields: [] },
      { id: "external-delay", nameAr: "حوالات خارجية متأخرة أو لم تصل", nameEn: "External Transfer Delay", defaultPriority: "HIGH", slaHours: 48, fields: [] },
      { id: "amount-mismatch", nameAr: "اختلاف المبلغ", nameEn: "Amount Mismatch", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "external-io", nameAr: "استلام/إرسال خارجي", nameEn: "External Send/Receive", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "transfer-fees", nameAr: "الرسوم", nameEn: "Transfer Fees", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "transfer-missing", nameAr: "عدم ظهور الحوالة", nameEn: "Transfer Not Appearing", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "other-transfer", nameAr: "أخرى - حوالات", nameEn: "Other - Transfer", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "bank-cards",
    nameAr: "البطاقات المصرفية",
    nameEn: "Bank Cards",
    icon: "CreditCard",
    types: [
      { id: "card-pin", nameAr: "نسيان/إعادة تعيين PIN", nameEn: "PIN Forgot/Reset", defaultPriority: "HIGH", slaHours: 12, fields: [] },
      { id: "card-lost", nameAr: "فقدان", nameEn: "Lost Card", defaultPriority: "CRITICAL", slaHours: 1, fields: [] },
      { id: "card-stop", nameAr: "إيقاف", nameEn: "Stop Card", defaultPriority: "CRITICAL", slaHours: 1, fields: [] },
      { id: "card-issue", nameAr: "إصدار وتجديد وتأخر الإصدار", nameEn: "Issuance/Renewal/Delay", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "card-fail", nameAr: "البطاقة لا تعمل", nameEn: "Card Not Working", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "card-decline", nameAr: "رفض شراء", nameEn: "Purchase Declined", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "atm-issue", nameAr: "مشكلة صراف", nameEn: "ATM Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "cash-no-out", nameAr: "خصم دون خروج النقد", nameEn: "Debit without Cash", defaultPriority: "CRITICAL", slaHours: 24, fields: [] },
      { id: "card-block", nameAr: "حظر/إعادة تفعيل", nameEn: "Block/Reactivate", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "card-validity", nameAr: "الصلاحية", nameEn: "Card Validity", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "card-app-link", nameAr: "الربط بالتطبيق", nameEn: "Link to App", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "other-card", nameAr: "أخرى - بطاقات", nameEn: "Other - Card", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "branches",
    nameAr: "الفروع والخدمات",
    nameEn: "Branches & Services",
    icon: "Building2",
    types: [
      { id: "branch-complaint", nameAr: "شكوى فرع", nameEn: "Branch Complaint", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "branch-delay", nameAr: "تأخر الخدمة", nameEn: "Service Delay", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "branch-liquidity", nameAr: "عدم توفر السيولة", nameEn: "No Liquidity", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "branch-hours", nameAr: "عدم الالتزام بالدوام", nameEn: "Working Hours Issue", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "branch-specialist", nameAr: "غياب المختص", nameEn: "Specialist Missing", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "branch-tx-fail", nameAr: "عدم إنجاز المعاملة", nameEn: "Transaction Not Completed", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "branch-org", nameAr: "سوء التنظيم", nameEn: "Bad Organization", defaultPriority: "LOW", slaHours: 48, fields: [] },
      { id: "branch-refusal", nameAr: "رفض الخدمة", nameEn: "Service Refusal", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "branch-procedures", nameAr: "عدم وضوح الإجراءات", nameEn: "Unclear Procedures", defaultPriority: "LOW", slaHours: 48, fields: [] },
      { id: "branch-manager", nameAr: "شكوى مدير فرع", nameEn: "Branch Manager Complaint", defaultPriority: "HIGH", slaHours: 72, fields: [] },
      { id: "branch-level", nameAr: "مستوى الخدمة", nameEn: "Service Level", defaultPriority: "LOW", slaHours: 48, fields: [] },
      { id: "other-branch", nameAr: "أخرى - فروع", nameEn: "Other - Branch", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "employees",
    nameAr: "الموظفون والعاملون",
    nameEn: "Employees",
    icon: "Users",
    types: [
      { id: "emp-behavior", nameAr: "سوء التعامل", nameEn: "Bad Behavior", defaultPriority: "HIGH", slaHours: 72, fields: [] },
      { id: "emp-respect", nameAr: "عدم الاحترام", nameEn: "Lack of Respect", defaultPriority: "HIGH", slaHours: 72, fields: [] },
      { id: "emp-non-help", nameAr: "عدم المساعدة", nameEn: "No Help Provided", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "emp-wrong-info", nameAr: "معلومات خاطئة", nameEn: "Wrong Information", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "emp-delay", nameAr: "تأخر المعاملات", nameEn: "Transaction Delay", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "emp-illegal-fees", nameAr: "طلب رسوم غير مستحقة", nameEn: "Illegal Fees Request", defaultPriority: "CRITICAL", slaHours: 24, fields: [] },
      { id: "emp-specific", nameAr: "شكوى موظف محدد", nameEn: "Specific Employee Complaint", defaultPriority: "HIGH", slaHours: 72, fields: [] },
      { id: "emp-commitment", nameAr: "عدم الالتزام", nameEn: "Lack of Commitment", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "emp-non-response", nameAr: "عدم الاستجابة", nameEn: "Non-Response", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "other-emp", nameAr: "أخرى - موظفون", nameEn: "Other - Employee", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "financing",
    nameAr: "التمويل والقروض",
    nameEn: "Financing & Loans",
    icon: "HandCoins",
    types: [
      { id: "fin-info", nameAr: "أنواع وشروط ومستندات", nameEn: "Types/Terms/Docs", defaultPriority: "LOW", slaHours: 48, fields: [] },
      { id: "fin-request", nameAr: "طلب تمويل", nameEn: "Financing Request", defaultPriority: "MEDIUM", slaHours: 120, fields: [] },
      { id: "fin-status", nameAr: "حالة الطلب", nameEn: "Request Status", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "fin-delay", nameAr: "تأخر الدراسة أو الصرف", nameEn: "Study/Disbursement Delay", defaultPriority: "MEDIUM", slaHours: 72, fields: [] },
      { id: "fin-refusal", nameAr: "رفض واعتراض", nameEn: "Refusal/Objection", defaultPriority: "HIGH", slaHours: 72, fields: [] },
      { id: "fin-installments", nameAr: "الأقساط ومواعيدها", nameEn: "Installments/Schedules", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "fin-pay-reg", nameAr: "تسجيل السداد", nameEn: "Payment Registration", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "fin-early", nameAr: "السداد المبكر", nameEn: "Early Payment", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "fin-clearance", nameAr: "مخالصة", nameEn: "Clearance", defaultPriority: "MEDIUM", slaHours: 72, fields: [] },
      { id: "fin-guarantees", nameAr: "ضمانات", nameEn: "Guarantees", defaultPriority: "MEDIUM", slaHours: 72, fields: [] },
      { id: "fin-balance", nameAr: "الرصيد المتبقي", nameEn: "Remaining Balance", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "other-fin", nameAr: "أخرى - تمويل", nameEn: "Other - Financing", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "fees",
    nameAr: "الرسوم والعمولات",
    nameEn: "Fees & Commissions",
    icon: "Percent",
    types: [
      { id: "fees-unexpected", nameAr: "رسوم غير متوقعة", nameEn: "Unexpected Fees", defaultPriority: "LOW", slaHours: 48, fields: [] },
      { id: "fees-commission", nameAr: "عمولة مختلفة", nameEn: "Different Commission", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "fees-duplicate", nameAr: "رسوم مكررة", nameEn: "Duplicate Fees", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "fees-objection", nameAr: "اعتراض على رسوم", nameEn: "Fees Objection", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "fees-opening", nameAr: "رسوم فتح الحساب والتحويلات والبطاقات والخدمات الإلكترونية", nameEn: "Account/Card/Transfer Fees", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "other-fees", nameAr: "أخرى - رسوم", nameEn: "Other - Fees", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "security-privacy",
    nameAr: "الأمان والخصوصية",
    nameEn: "Security & Privacy",
    icon: "ShieldAlert",
    types: [
      { id: "sec-unauthorized", nameAr: "عملية غير مصرح بها", nameEn: "Unauthorized Process", defaultPriority: "CRITICAL", slaHours: 4, fields: [] },
      { id: "sec-hacking", nameAr: "اختراق", nameEn: "Hacking", defaultPriority: "CRITICAL", slaHours: 2, fields: [] },
      { id: "sec-usage", nameAr: "استخدام الحساب دون علم العميل", nameEn: "Account Usage without Knowledge", defaultPriority: "CRITICAL", slaHours: 4, fields: [] },
      { id: "sec-fraud", nameAr: "احتيال", nameEn: "Fraud", defaultPriority: "CRITICAL", slaHours: 4, fields: [] },
      { id: "sec-impersonation", nameAr: "انتحال", nameEn: "Impersonation", defaultPriority: "CRITICAL", slaHours: 4, fields: [] },
      { id: "sec-disclosure", nameAr: "كشف معلومات", nameEn: "Information Disclosure", defaultPriority: "CRITICAL", slaHours: 8, fields: [] },
      { id: "sec-verification", nameAr: "صرف حوالة دون تحقق كافٍ", nameEn: "Paid without Verification", defaultPriority: "CRITICAL", slaHours: 12, fields: [] },
      { id: "sec-confidentiality", nameAr: "سرية البيانات", nameEn: "Data Confidentiality", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "other-sec", nameAr: "أخرى - أمان", nameEn: "Other - Security", defaultPriority: "CRITICAL", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "agents",
    nameAr: "الوكلاء ونقاط الخدمة",
    nameEn: "Agents & Service Points",
    icon: "Store",
    types: [
      { id: "agent-refusal", nameAr: "رفض سحب/إيداع", nameEn: "Withdrawal/Deposit Refusal", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "agent-commission", nameAr: "عمولة غير معلنة", nameEn: "Hidden Commission", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "agent-liquidity", nameAr: "عدم توفر سيولة", nameEn: "No Liquidity", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "agent-delay", nameAr: "تأخر", nameEn: "Delay", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "agent-receipt", nameAr: "عدم تسليم إيصال", nameEn: "No Receipt Given", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
      { id: "agent-behavior", nameAr: "سوء تعامل", nameEn: "Bad Behavior", defaultPriority: "MEDIUM", slaHours: 48, fields: [] },
      { id: "agent-debit", nameAr: "خصم دون تنفيذ", nameEn: "Debit without Execution", defaultPriority: "CRITICAL", slaHours: 24, fields: [] },
      { id: "agent-transfer", nameAr: "مشكلة حوالة عبر وكيل", nameEn: "Agent Transfer Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
      { id: "other-agent", nameAr: "أخرى - وكلاء", nameEn: "Other - Agent", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "general-inquiry",
    nameAr: "الاستفسارات العامة",
    nameEn: "General Inquiries",
    icon: "HelpCircle",
    types: [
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
      { id: "inq-new", nameAr: "الخدمات الجديدة", nameEn: "New Services Info", defaultPriority: "LOW", slaHours: 24, fields: [] },
      { id: "other-inq", nameAr: "أخرى - استفسارات", nameEn: "Other - General", defaultPriority: "LOW", slaHours: 24, fields: [] }
    ]
  },
  {
    id: "other-domain",
    nameAr: "مجال خدمة آخر",
    nameEn: "Other Domain",
    icon: "MoreHorizontal",
    types: [
      { id: "other-type", nameAr: "نوع آخر", nameEn: "Other Type", defaultPriority: "MEDIUM", slaHours: 24, fields: [] }
    ]
  }
];
