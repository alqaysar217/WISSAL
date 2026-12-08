"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.onComplaintCreated = void 0;
const firestore_1 = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");
admin.initializeApp();
/**
 * دالة سحابية تعمل عند إنشاء بلاغ جديد.
 * تتولى توليد الرقم المرجعي وإرسال الإشعارات الأولية.
 */
exports.onComplaintCreated = (0, firestore_1.onDocumentCreated)("complaints/{complaintId}", async (event) => {
    const snapshot = event.data;
    if (!snapshot)
        return;
    const data = snapshot.data();
    // التأكد من عدم وجود رقم مرجعي مسبق (Idempotency)
    if (data.referenceNumber && !data.referenceNumber.startsWith("TEMP-"))
        return;
    const db = admin.firestore();
    const complaintId = event.params.complaintId;
    const currentYear = new Date().getFullYear();
    const counterRef = db.doc("settings/counters");
    try {
        await db.runTransaction(async (transaction) => {
            const counterDoc = await transaction.get(counterRef);
            let count = 1;
            if (counterDoc.exists) {
                const counterData = counterDoc.data();
                if (counterData?.lastYear === currentYear) {
                    count = (counterData.complaintsCount || 0) + 1;
                }
            }
            const paddedCount = count.toString().padStart(4, "0");
            const refNumber = `WD-${currentYear}-${paddedCount}`;
            // 1. تحديث العدادات للسنة الحالية
            transaction.set(counterRef, {
                complaintsCount: count,
                lastYear: currentYear,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            }, { merge: true });
            // 2. تحديث مستند الشكوى بالرقم الجديد
            transaction.update(snapshot.ref, {
                referenceNumber: refNumber,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
            // 3. إضافة حدث في سجل التايم لاين
            const eventRef = snapshot.ref.collection("events").doc();
            transaction.set(eventRef, {
                type: 'CREATE',
                actorId: 'wissal-cloud',
                actorName: 'نظام وصال السحابي',
                actorType: 'SYSTEM',
                descriptionAr: `تم توليد الرقم المرجعي النهائي: ${refNumber}`,
                descriptionEn: `Final reference number generated: ${refNumber}`,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
            });
            // 4. إرسال إشعار آلي لقسم خدمة العملاء
            const notificationRef = db.collection("notifications").doc();
            transaction.set(notificationRef, {
                targetDepartment: data.assignedDepartment || 'customer_service',
                titleAr: `بلاغ جديد وارد: ${refNumber}`,
                titleEn: `New Complaint Received: ${refNumber}`,
                bodyAr: `تم استلام بلاغ جديد من العميل ${data.customerName} بانتظار المعالجة.`,
                bodyEn: `New complaint received from ${data.customerName} pending review.`,
                type: 'STATUS',
                complaintId: complaintId,
                isRead: false,
                createdAt: admin.firestore.FieldValue.serverTimestamp()
            });
        });
        console.log(`Successfully generated Ref ${complaintId} -> ${currentYear}`);
    }
    catch (error) {
        console.error("Cloud Function Transaction Failed:", error);
    }
});
//# sourceMappingURL=index.js.map