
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
  | 'CANCELLED'
  | 'DELETED_BY_CUSTOMER';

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

export interface ComplaintEvent {
  id: string;
  type: 'CREATE' | 'STATUS_CHANGE' | 'ASSIGN' | 'TRANSFER' | 'RETURN' | 'MESSAGE' | 'INTERNAL_NOTE' | 'SLA_BREACH' | 'SOLUTION' | 'CLOSE';
  actorId: string;
  actorName: string;
  actorType: 'CUSTOMER' | 'EMPLOYEE' | 'SYSTEM' | 'AI';
  descriptionAr: string;
  descriptionEn: string;
  metadata?: Record<string, any>;
  attachments?: string[];
  createdAt: Timestamp;
}

export interface Complaint {
  id: string;
  referenceNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  categoryId: string;
  typeId: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  description: string;
  dynamicFields: Record<string, any>;
  attachments?: string[];
  entryChannel?: string;
  assignedTo?: string;
  assignedDepartment?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
