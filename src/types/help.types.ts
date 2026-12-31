import type { UserRole } from './admin.types';

export type HelpItemType = 'INSTRUCTION' | 'SHORTCUT';

export type ComplaintCategory =
  | 'ORDER_ISSUE'
  | 'DELIVERY_ISSUE'
  | 'PAYMENT_REFUND'
  | 'STORE_CATALOG'
  | 'APP_BUG'
  | 'ACCOUNT_ACCESS'
  | 'OTHER';

export type ComplaintPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type ComplaintStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'CLOSED';

export interface HelpGuide {
  id: string;
  targetRole: UserRole;
  type: HelpItemType;
  category: string;
  title: string;
  summary: string;
  steps: string[];
  shortcutLabel?: string;
  shortcutAction?: string;
  sortOrder?: number;
  active: boolean;
  createdAt?: string;
}

export interface HelpGuidePayload {
  targetRole: UserRole;
  type: HelpItemType;
  category: string;
  title: string;
  summary: string;
  steps: string[];
  shortcutLabel?: string;
  shortcutAction?: string;
  sortOrder?: number;
  active?: boolean;
}

export interface HelpComplaint {
  id: string;
  ticketNumber: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  userRole: UserRole;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  subject: string;
  description: string;
  relatedOrderId?: string;
  relatedStoreId?: string;
  status: ComplaintStatus;
  adminNote?: string;
  createdAt?: string;
  updatedAt?: string;
  resolvedAt?: string;
}

export interface ChatbotEffortInfo {
  enabled: boolean;
  status: string;
  estimatedTotalEffort: string;
  phases: Array<{ phase: string; estimate: string; scope: string }>;
}

export interface HelpCenterResponse {
  role: UserRole;
  shortcuts: HelpGuide[];
  instructions: HelpGuide[];
  chatbotRoadmap: ChatbotEffortInfo;
}
