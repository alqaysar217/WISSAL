import { Category } from "../../types/wissal";

export const transfersCategory: Category = {
  id: "transfers",
  nameAr: "الحوالات والتحويلات المالية",
  nameEn: "Transfers",
  icon: "ArrowLeftRight",
  types: [
    { id: "trans-delay", nameAr: "تأخر وصول الحوالة", nameEn: "Transfer Delay", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-missing", nameAr: "حوالة لم تصل للمستفيد", nameEn: "Missing for Beneficiary", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-wrong-receiver", nameAr: "حوالة استلمها شخص آخر", nameEn: "Received by Wrong Person", defaultPriority: "CRITICAL", slaHours: 12, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-unauthorized-payout", nameAr: "صرف حوالة لغير صاحب الاستحقاق", nameEn: "Unauthorized Payout", defaultPriority: "CRITICAL", slaHours: 12, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-name-mismatch", nameAr: "اختلاف اسم المستفيد", nameEn: "Name Mismatch", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-deduction-no-exec", nameAr: "خصم المبلغ دون تنفيذ الحوالة", nameEn: "Deduction No Execution", defaultPriority: "CRITICAL", slaHours: 8, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-wrong-target", nameAr: "تحويل لمبلغ إلى حساب خاطئ", nameEn: "Wrong Account Transfer", defaultPriority: "HIGH", slaHours: 12, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-cancel-issue", nameAr: "مشكلة في إلغاء حوالة", nameEn: "Cancellation Issue", defaultPriority: "MEDIUM", slaHours: 24, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-refund", nameAr: "مشكلة في استرجاع مبلغ حوالة", nameEn: "Refund Issue", defaultPriority: "MEDIUM", slaHours: 48, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-intl-delay", nameAr: "تأخر أو عدم وصول حوالة خارجية", nameEn: "Intl Transfer Issue", defaultPriority: "HIGH", slaHours: 72, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-intl-amount", nameAr: "اختلاف مبلغ الحوالة المستلمة", nameEn: "Amount Mismatch", defaultPriority: "HIGH", slaHours: 24, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] },
    { id: "trans-fees-dispute", nameAr: "اعتراض على رسوم أو عمولات الحوالة", nameEn: "Fees Dispute", defaultPriority: "LOW", slaHours: 48, fields: [{ id: "trans-ref", labelAr: "رقم الحوالة أو اسم المستلم", labelEn: "Transfer Ref or Recipient", type: "text", required: true, sensitivity: "PRIVATE" }] }
  ]
};