
import { Category } from "../../types/wissal";

export const bindowalPayCategory: Category = {
  id: "bindowal-pay",
  nameAr: "محفظة بن دول باي",
  nameEn: "Bin Dowal Pay",
  icon: "Wallet",
  types: [
    { id: "pay-login", nameAr: "تعذر تسجيل الدخول للمحفظة", nameEn: "Pay Login Issue", defaultPriority: "HIGH", slaHours: 4, fields: [{ id: "wallet-id", labelAr: "معرف المحفظة / الهاتف", labelEn: "Wallet ID", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "pay-reset", nameAr: "مشكلة إعادة تعيين الرقم السري", nameEn: "PIN Reset Issue", defaultPriority: "MEDIUM", slaHours: 12, fields: [] },
    { id: "pay-otp", nameAr: "عدم وصول رمز التحقق للمحفظة", nameEn: "Pay OTP Issue", defaultPriority: "HIGH", slaHours: 2, fields: [] },
    { id: "pay-activation", nameAr: "مشكلة في تفعيل المحفظة", nameEn: "Wallet Activation", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
    { id: "pay-freeze", nameAr: "تجميد المحفظة أو إيقافها", nameEn: "Wallet Frozen", defaultPriority: "HIGH", slaHours: 12, fields: [] },
    { id: "pay-deposit", nameAr: "مشكلة في الإيداع للمحفظة", nameEn: "Deposit Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
    { id: "pay-withdrawal", nameAr: "مشكلة في السحب من المحفظة", nameEn: "Withdrawal Issue", defaultPriority: "HIGH", slaHours: 24, fields: [] },
    { id: "pay-deduction-err", nameAr: "خصم مبلغ دون إتمام العملية", nameEn: "Deduction Error", defaultPriority: "CRITICAL", slaHours: 8, fields: [] },
    { id: "pay-missing-transfer", nameAr: "حوالة لم تصل إلى المحفظة", nameEn: "Missing Transfer", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "ref", labelAr: "مرجع العملية", labelEn: "Ref", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "pay-balance-err", nameAr: "عدم تطابق رصيد المحفظة", nameEn: "Balance Mismatch", defaultPriority: "HIGH", slaHours: 12, fields: [] },
    { id: "pay-bills", nameAr: "مشكلة في دفع الفواتير", nameEn: "Bill Payment Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [] },
    { id: "pay-wallet-transfer", nameAr: "مشكلة في التحويل لمحفظة أخرى", nameEn: "Wallet to Wallet", defaultPriority: "HIGH", slaHours: 12, fields: [] },
    { id: "pay-receive", nameAr: "مشكلة في استلام تحويل للمحفظة", nameEn: "Receiving Issue", defaultPriority: "HIGH", slaHours: 12, fields: [] },
    { id: "pay-dispute", nameAr: "طلب إلغاء أو اعتراض على عملية", nameEn: "Dispute / Cancellation", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "ref", labelAr: "مرجع العملية", labelEn: "Ref", type: "text", required: true, sensitivity: "PRIVATE" }] }
  ]
};
