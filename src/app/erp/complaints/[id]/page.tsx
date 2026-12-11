'use client';

import { useMemo, useState, use } from 'react';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { takeOwnershipTransaction, updateStatusTransaction, sendNotification } from '@/firebase/non-blocking-updates';
import { useERP } from '@/context/erp-context';
import { useToast } from '@/hooks/use-toast';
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
  const { t, lang, userProfile, isProfileLoading, allRealDepts, normalizeDept } = useERP();
  const { toast } = useToast();
  const isRtl = lang === 'ar';

  const [isActionProcessing, setIsActionProcessing] = useState(false);

  // 1. Core Data Fetching
  const complaintRef = useMemoFirebase(() => 
    (complaintId && user && firestore) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  const customerProfileRef = useMemoFirebase(() => 
    (complaint?.customerId && firestore) ? doc(firestore, 'users', complaint.customerId) : null
  , [firestore, complaint?.customerId]);
  const { data: customerProfile } = useDoc<UserProfile>(customerProfileRef);

  const auditLogsQuery = useMemoFirebase(() => 
    (complaintId && firestore) ? query(collection(firestore, 'complaints', complaintId, 'audit_logs'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId]);
  const { data: auditLogs } = useCollection(auditLogsQuery);

  const messagesQuery = useMemoFirebase(() => 
    (complaintId && firestore) ? query(collection(firestore, 'complaints', complaintId, 'messages'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId]);
  const { data: allMessages } = useCollection(messagesQuery);

  // 2. Permissions & Business Logic
  const userDept = useMemo(() => normalizeDept(userProfile?.department || ''), [userProfile, normalizeDept]);
  const isOwner = useMemo(() => complaint?.assignedTo === user?.uid, [complaint, user]);
  const isUnassigned = useMemo(() => !complaint?.assignedTo, [complaint]);
  const isSolved = useMemo(() => complaint?.status === 'SOLVED' || complaint?.status === 'CLOSED', [complaint]);
  
  const isCS = useMemo(() => userDept === 'customer_service' || userProfile?.role === 'ADMIN' || userProfile?.role === 'TOP_MANAGEMENT' || !!userProfile?.isDeveloper, [userDept, userProfile]);
  const canSeeCustomerChat = useMemo(() => isCS || isOwner, [isCS, isOwner]);

  // 3. Action Handlers
  const handleTakeOwnership = async () => {
    if (!firestore || !userProfile) return;
    await takeOwnershipTransaction(firestore, complaintId, userProfile.uid, userProfile.name, userProfile.department);
  };

  const handleSolve = async () => {
    if (!firestore || !userProfile) return;
    await updateStatusTransaction(firestore, complaintId, userProfile, 'SOLVED', 'تم حل البلاغ واعتماد النتيجة', 'Ticket Solved and approved');
  };

  const handleTransfer = async (deptId: string) => {
    if (!firestore || !userProfile) return;
    const targetDeptName = allRealDepts.find(d => d.id === deptId)?.nameAr || deptId;
    
    await updateStatusTransaction(firestore, complaintId, userProfile, 'TRANSFERRED', `تم تحويل البلاغ لقسم: ${targetDeptName}`, `Transferred to: ${deptId}`);
    await addDoc(collection(firestore, 'complaints', complaintId, 'audit_logs'), {
      type: 'TRANSFER',
      actorId: userProfile.uid,
      actorName: userProfile.name,
      descriptionAr: `تحويل إداري للقسم الفني: ${targetDeptName}`,
      descriptionEn: `Routed to tech dept: ${deptId}`,
      createdAt: serverTimestamp(),
    });
  };

  const handleHandover = async (staffId: string, staffName: string) => {
    if (!firestore || !userProfile) return;
    // Logic for internal department handover
    await addDoc(collection(firestore, 'handovers'), {
      sourceStaffId: userProfile.uid,
      sourceStaffName: userProfile.name,
      targetStaffId: staffId,
      targetStaffName: staffName,
      department: userProfile.department,
      taskIds: [complaintId],
      status: 'PENDING',
      createdAt: serverTimestamp()
    });
  };

  const handleSendMessage = async (text: string, channel: 'CUSTOMER' | 'INTERNAL', attachments: string[]) => {
    if (!firestore || !userProfile || !complaint) return;
    
    setIsActionProcessing(true);
    try {
      // Auto-assign if replying to unassigned
      if (isUnassigned) await handleTakeOwnership();

      await addDoc(collection(firestore, 'complaints', complaintId, 'messages'), {
        channel,
        actorId: userProfile.uid,
        actorName: userProfile.name,
        actorType: 'EMPLOYEE',
        text,
        attachments,
        createdAt: serverTimestamp(),
      });

      // Dispatch Notifications
      if (channel === 'CUSTOMER') {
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
      } else {
        sendNotification(firestore, {
          userId: (complaint.assignedDepartment === userDept) ? null : complaint.assignedTo,
          targetDepartment: complaint.assignedDepartment,
          recipientType: 'STAFF',
          flow: 'INTERNAL_DEPT',
          titleAr: `ملاحظة فنية: ${complaint.referenceNumber}`,
          titleEn: `Tech Note: ${complaint.referenceNumber}`,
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
      {/* 1. Top Actions Bar */}
      <StatusActions 
        complaint={complaint}
        userProfile={userProfile}
        isOwner={isOwner}
        isUnassigned={isUnassigned}
        isSolved={isSolved}
        onTakeOwnership={handleTakeOwnership}
        onSolve={handleSolve}
        onTransfer={handleTransfer}
        onHandover={handleHandover}
        onArchive={async () => {}}
        allDepts={allRealDepts}
        firestore={firestore}
        t={t}
        isRtl={isRtl}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        {/* 2. Left Sidebar (Profile & Logs) */}
        <ComplaintSidebar 
          complaint={complaint}
          customerProfile={customerProfile}
          auditLogs={auditLogs || []}
          t={t}
          isRtl={isRtl}
        />

        {/* 3. Main Chat Area */}
        <ComplaintChatArea 
          complaint={complaint}
          messages={allMessages || []}
          canSeeCustomerChat={canSeeCustomerChat}
          onSendMessage={handleSendMessage}
          isSending={isActionProcessing}
          t={t}
          isRtl={isRtl}
          currentUserUid={user?.uid || ''}
          isLocked={isSolved}
        />
      </div>
    </div>
  );
}
