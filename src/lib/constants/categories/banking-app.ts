
import { Category } from "../../types/wissal";

export const bankingAppCategory: Category = {
  id: "banking-app",
  nameAr: "تطبيق البنك",
  nameEn: "Banking Application",
  icon: "Smartphone",
  types: [
    { id: "app-login", nameAr: "تعذر تسجيل الدخول", nameEn: "Login Issue", defaultPriority: "HIGH", slaHours: 4, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-forgot-pass", nameAr: "نسيان كلمة المرور أو مشكلة في إعادة تعيينها", nameEn: "Forgot Password", defaultPriority: "MEDIUM", slaHours: 12, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-username", nameAr: "مشكلة في اسم المستخدم", nameEn: "Username Issue", defaultPriority: "LOW", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-otp", nameAr: "عدم وصول رمز التحقق OTP", nameEn: "OTP Issue", defaultPriority: "HIGH", slaHours: 2, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-change-phone", nameAr: "مشكلة في تغيير رقم الهاتف المرتبط بالتطبيق", nameEn: "Change Phone Issue", defaultPriority: "HIGH", slaHours: 12, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-activation", nameAr: "مشكلة في تفعيل الحساب داخل التطبيق", nameEn: "Activation Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-crash", nameAr: "توقف التطبيق عن العمل", nameEn: "App Crash", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-update", nameAr: "مشكلة في تحديث التطبيق", nameEn: "Update Issue", defaultPriority: "LOW", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-balance-view", nameAr: "عدم ظهور رصيد الحساب", nameEn: "Balance Not Showing", defaultPriority: "MEDIUM", slaHours: 12, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-tx-view", nameAr: "عدم ظهور العمليات المصرفية", nameEn: "Transactions Not Showing", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-transfer-exec", nameAr: "مشكلة في تنفيذ التحويلات من التطبيق", nameEn: "Transfer Execution", defaultPriority: "HIGH", slaHours: 12, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-failed-tx", nameAr: "فشل عملية مصرفية من خلال التطبيق", nameEn: "Failed Transaction", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-deduction-err", nameAr: "خصم مبلغ دون اكتمال العملية داخل التطبيق", nameEn: "Deduction Error", defaultPriority: "CRITICAL", slaHours: 8, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-notification", nameAr: "مشكلة في الإشعارات", nameEn: "Notification Issue", defaultPriority: "LOW", slaHours: 48, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-data-view", nameAr: "مشكلة في عرض بيانات الحساب", nameEn: "Data View Issue", defaultPriority: "LOW", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-access-toggle", nameAr: "مشكلة في إلغاء أو إعادة تفعيل الدخول للتطبيق", nameEn: "Access Toggle Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "app-other-tech", nameAr: "مشكلة تقنية أخرى في التطبيق", nameEn: "Other Technical Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "acc-num", labelAr: "رقم الحساب", labelEn: "Account Number", type: "text", required: true, sensitivity: "PRIVATE" }] }
  ]
};
