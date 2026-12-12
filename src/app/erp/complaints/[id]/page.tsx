'use client';

import { useMemo, useState, use } from 'react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { takeOwnershipTransaction, updateStatusTransaction, transferToDeptTransaction, sendNotification } from '@/firebase/non-blocking-updates';
import { useERP } from '@/context/erp-context';
import { Loader2 } from 'lucide-react';
import { ComplaintSidebar } from './_components/sidebar';
import { ComplaintChatArea } from './_components/chat-area';
import { StatusActions } from './_components/status-actions';
import { Complaint, UserProfile } from '@/lib/types/wissal';

export default function ComplaintDetailsRefactored({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const complaintId = resolvedParams.id;
  
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang, userProfile, isProfileLoading, allRealDepts, normalizeDept, getDeptName } = useERP();
  const isRtl = lang === 'ar';

  const [isActionProcessing, setIsActionProcessing] = useState(false);

  // 1. جلب البيانات الأساسية
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  const customerProfileRef = useMemoFirebase(() => 
    (complaint?.customerId && firestore) ? doc(firestore, 'users', complaint.customerId) : null
  , [firestore, complaint?.customerId]);
  const { data: customerProfile } = useDoc<UserProfile>(customerProfileRef);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && firestore) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId]);
  const { data: events } = useCollection(eventsQuery);

  const messagesQuery = useMemoFirebase(() => 
    (complaintId && firestore) ? query(collection(firestore, 'complaints', complaintId, 'messages'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId]);
  const { data: allMessages } = useCollection(messagesQuery);

  // 2. تحليل الصلاحيات والمسارات الوظيفية
  const userDept = useMemo(() => normalizeDept(userProfile?.department || ''), [userProfile, normalizeDept]);
  const isCS = useMemo(() => userDept === 'customer_service' || userProfile?.role === 'ADMIN' || !!userProfile?.isDeveloper, [userDept, userProfile]);
  
  const isOwner = useMemo(() => complaint?.assignedTo === user?.uid, [complaint, user]);
  
  const isUnassigned = useMemo(() => {
    return !complaint?.assignedTo;
  }, [complaint]);

  const isSolved = useMemo(() => complaint?.status === 'SOLVED' || complaint?.status === 'CLOSED', [complaint]);
  
  const canSeeCustomerChat = useMemo(() => isCS, [isCS]);

  // 3. معالجة الإجراءات
  const handleTakeOwnership = async () => {
    if (!firestore || !userProfile) return;
    await takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department);
  };

  const handleSolve = async () => {
    if (!firestore || !userProfile || !isCS) return;
    await updateStatusTransaction(firestore, complaintId, userProfile, 'SOLVED', 'تم حل البلاغ واعتماد النتيجة', 'Ticket Solved and approved');
  };

  const handleTransfer = async (deptId: string) => {
    if (!firestore || !userProfile) return;
    const targetDeptName = allRealDepts.find(d => d.id === deptId)?.nameAr || deptId;
    
    await transferToDeptTransaction(
      firestore, 
      complaintId, 
      userProfile, 
      deptId, 
      `تم تحويل البلاغ لقسم: ${targetDeptName}`, 
      `Transferred to: ${deptId}`
    );
  };

  const handleSendMessage = async (text: string, channel: 'CUSTOMER' | 'INTERNAL', attachments: string[]) => {
    if (!firestore || !userProfile || !complaint) return;
    
    setIsActionProcessing(true);
    try {
      // استلام تلقائي إذا كان الموظف في نفس القسم المالك للبلاغ حالياً
      if (isUnassigned && normalizeDept(complaint.assignedDepartment || '') === userDept) {
        await handleTakeOwnership();
      }

      await addDoc(collection(firestore, 'complaints', complaintId, 'messages'), {
        channel,
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        text,
        attachments,
        createdAt: serverTimestamp(),
      });

      if (channel === 'CUSTOMER' && isCS) {
        // تنبيه موجه للعميل
        sendNotification(firestore, {
          userId: complaint.customerId,
          recipientType: 'CUSTOMER',
          flow: 'CUSTOMER_CS',
          titleAr: `رد جديد من البنك: ${complaint.referenceNumber}`,
          titleEn: `New Bank Reply: ${complaint.referenceNumber}`,
          bodyAr: text.substring(0, 100),
          bodyEn: text.substring(0, 100),
          type: 'MESSAGE',
          complaintId
        });
      } else if (channel === 'INTERNAL') {
        // توجيه شخصي ذكي لتقليل الإزعاج
        const isFromTech = userDept !== 'customer_service';
        
        // إذا كان الفني يرسل لخدمة العملاء: نوجه للشخص الذي بدأ الرحلة (lastCsOwnerId)
        // إذا كانت خدمة العملاء ترسل للفني: نوجه للشخص المستلم للمهمة هناك (assignedTo)
        const targetUserId = isFromTech ? complaint.lastCsOwnerId : complaint.assignedTo;
        const targetDept = isFromTech ? 'customer_service' : complaint.assignedDepartment;

        sendNotification(firestore, {
          userId: targetUserId || null, // التوجيه الشخصي له الأولوية
          targetDepartment: targetUserId ? null : targetDept, // إذا لم يستلمها أحد، تذهب للقسم كاملاً
          recipientType: 'STAFF',
          flow: 'INTERNAL_DEPT',
          titleAr: `رسالة داخلية من ${getDeptName(userDept)}: ${complaint.referenceNumber}`,
          titleEn: `Internal Message from ${userDept}: ${complaint.referenceNumber}`,
          bodyAr: text.substring(0, 100),
          bodyEn: text.substring(0, 100),
          type: 'MESSAGE',
          complaintId
        });
      }
    } finally {
      setIsActionProcessing(false);
    }
  };

  if (isCompLoading || isProfileLoading) return <div className="h-screen flex items-center justify-center opacity-40"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>;
  if (!complaint) return <div className="p-10 text-center font-black">404 - {isRtl ? 'البلاغ غير موجود' : 'Ticket not found'}</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      <StatusActions 
        complaint={complaint}
        userProfile={userProfile}
        isOwner={isOwner}
        isUnassigned={isUnassigned}
        isSolved={isSolved}
        onTakeOwnership={handleTakeOwnership}
        onSolve={handleSolve}
        onTransfer={handleTransfer}
        onHandover={async () => {}}
        onArchive={async () => {}}
        allDepts={allRealDepts}
        firestore={firestore}
        t={t}
        isRtl={isRtl}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        <ComplaintSidebar 
          complaint={complaint}
          customerProfile={customerProfile}
          auditLogs={events || []}
          t={t}
          isRtl={isRtl}
        />

        <ComplaintChatArea 
          complaint={complaint}
          messages={allMessages || []}
          canSeeCustomerChat={canSeeCustomerChat}
          onSendMessage={handleSendMessage}
          isSending={isActionProcessing}
          t={t}
          isRtl={isRtl}
          currentUserUid={user?.uid || ''}
          userDept={userDept}
          isLocked={isSolved}
        />
      </div>
    </div>
  );
}
