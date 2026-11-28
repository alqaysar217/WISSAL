import { Timestamp } from "firebase/firestore";

export type ComplaintStatus = 
  | 'NEW' 
  | 'PENDING_REVIEW' 
  | 'IN_REVIEW' 
  | 'WAITING_FOR_CUSTOMER' 
  | 'ASSIGNED' 
  | 'TRANSFERRED' 
  | 'IN_PROGRESS' 
  | 'RETURNED' 
  | 'WAITING_EXTERNAL' 
  | 'SOLVED' 
  | 'CLOSED' 
  | 'REJECTED' 
  | 'REOPENED' 
  | 'CANCELLED';

export type ComplaintPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type FieldType = 'text' | 'number' | 'date' | 'select' | 'textarea' | 'file';

export interface DynamicField {
  id: string;
  labelAr: string;
  labelEn: string;
  type: FieldType;
  required: boolean;
  options?: { labelAr: string; labelEn: string; value: string }[];
  placeholderAr?: string;
  placeholderEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  sensitivity: 'PUBLIC' | 'PRIVATE' | 'SENSITIVE';
}

export interface ComplaintType {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  icon?: string;
  fields: DynamicField[];
  defaultPriority: ComplaintPriority;
  slaHours: number;
}

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  types: ComplaintType[];
}

export interface Message {
  id: string;
  complaintId: string;
  senderId: string;
  senderName: string;
  senderType: 'CUSTOMER' | 'EMPLOYEE' | 'SYSTEM' | 'AI';
  content: string;
  attachments?: Attachment[];
  createdAt: Timestamp;
  isInternal: boolean; // For ERP internal notes
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
  category: 'IDENTITY' | 'SCREENSHOT' | 'RECEIPT' | 'DOCUMENT' | 'OTHER';
  uploadedBy: string;
  uploadedAt: Timestamp;
}

export interface Complaint {
  id: string;
  referenceNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  preferredContactMethod: 'APP' | 'PHONE' | 'WHATSAPP';
  categoryId: string;
  typeId: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  description: string;
  dynamicFields: Record<string, any>;
  attachments: Attachment[];
  assignedTo?: string; // Employee ID
  assignedDepartment?: string; // Department ID
  currentSlaDeadline?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  role: 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN' | 'SUPPORT' | 'MANAGER';
  department?: string;
  branch?: string;
  isOnline: boolean;
  createdAt: Timestamp;
}
