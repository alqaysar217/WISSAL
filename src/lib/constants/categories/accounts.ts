
import { Category } from "../../types/wissal";

export const accountsCategory: Category = {
  id: "bank-accounts",
  nameAr: "الحسابات المصرفية",
  nameEn: "Bank Accounts",
  icon: "University",
  types: [
    { id: "acc-balance", nameAr: "مشكلة في الرصيد", nameEn: "Balance Issue", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-deduction", nameAr: "خصم مبلغ غير معروف أو غير مصرح به", nameEn: "Unknown Deduction", defaultPriority: "CRITICAL", slaHours: 12, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-missing-dep", nameAr: "إيداع مبلغ لم يظهر في الحساب", nameEn: "Missing Deposit", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-dep-exec", nameAr: "مشكلة في تنفيذ عملية إيداع", nameEn: "Deposit Execution Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-wd-exec", nameAr: "مشكلة في تنفيذ عملية سحب", nameEn: "Withdrawal Execution Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-record", nameAr: "مشكلة في تسجيل عملية مصرفية", nameEn: "Recording Issue", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-data-err", nameAr: "خطأ في بيانات الحساب", nameEn: "Account Data Error", defaultPriority: "LOW", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-update-info", nameAr: "مشكلة في تحديث البيانات الشخصية", nameEn: "Update Info Issue", defaultPriority: "LOW", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-update-phone", nameAr: "مشكلة في تحديث رقم الهاتف", nameEn: "Update Phone Issue", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-update-id", nameAr: "مشكلة في تحديث بيانات الهوية", nameEn: "Update ID Issue", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-suspension", nameAr: "إيقاف الحساب دون وضوح السبب", nameEn: "Account Suspension", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-lift-suspension", nameAr: "مشكلة في رفع إيقاف الحساب", nameEn: "Lifting Suspension Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-freeze", nameAr: "تجميد الحساب أو تعليق الخدمات عليه", nameEn: "Frozen Account", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-reactivate", nameAr: "مشكلة في إعادة تفعيل الحساب", nameEn: "Re-activation Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-close", nameAr: "مشكلة في إغلاق الحساب", nameEn: "Closure Issue", defaultPriority: "LOW", slaHours: 72, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-access", nameAr: "عدم القدرة على الوصول للحساب", nameEn: "Access Issue", defaultPriority: "HIGH", slaHours: 12, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-statement-err", nameAr: "خطأ في كشف الحساب أو بيانات العمليات", nameEn: "Statement Error", defaultPriority: "LOW", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "acc-dispute", nameAr: "اعتراض على عملية مصرفية", nameEn: "Transaction Dispute", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] }
  ]
};
