export interface FileItem {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  position: string;
  department: string;
}

export interface EnterpriseApplication {
  id: string;
  companyName: string;
  creditCode: string;
  registeredAddress: string;
  businessScope: string;
  businessLicense: FileItem;
  contacts: Contact[];
  callbackUrl: string;
  encryptKey: string;
  ipWhitelist: string[];
  subscribedEvents: string[];
  status: 'draft' | 'submitted' | 'reviewing' | 'approved' | 'rejected';
  submitTime?: string;
}

export interface ReviewRecord {
  id: string;
  applicationId: string;
  stage: 'material' | 'qualification' | 'contract';
  status: 'pending' | 'pass' | 'reject' | 'supplement';
  operator: string;
  operateTime: string;
  remark: string;
  supplementItems?: string[];
}

export interface ApiItem {
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  path: string;
  description: string;
}

export interface PricingTier {
  name: string;
  quota: number;
  price: number;
  unit: string;
}

export interface OpenCapability {
  id: string;
  name: string;
  category: 'account' | 'audit' | 'message' | 'data';
  icon: string;
  description: string;
  fullDescription: string;
  permissionBoundaries: string[];
  apiList: ApiItem[];
  status: 'open' | 'applying' | 'activated' | 'expired';
  applyCount: number;
  docUrl: string;
  pricing: PricingTier[];
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  sender: string;
  senderRole: 'partner' | 'platform';
  content: string;
  attachments: FileItem[];
  sendTime: string;
  isRead: boolean;
}

export interface AccessTicket {
  id: string;
  capabilityId: string;
  capabilityName: string;
  title: string;
  requirement: string;
  attachments: FileItem[];
  status: 'open' | 'processing' | 'pending' | 'resolved' | 'closed';
  assignee?: string;
  creator: string;
  createTime: string;
  updateTime: string;
  messages: TicketMessage[];
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  expectedResult: string;
  actualResult?: string;
  status: 'not_run' | 'pass' | 'fail';
}

export interface SandboxEnv {
  capabilityId: string;
  capabilityName: string;
  endpoint: string;
  appId: string;
  appSecret: string;
  testAccount: string;
  testPassword: string;
  expireTime: string;
  testCases: TestCase[];
  submissionStatus: 'not_started' | 'in_progress' | 'submitted' | 'passed' | 'failed';
  passRate?: number;
  reportUrl?: string;
}

export interface AcceptanceCriterion {
  id: string;
  name: string;
  description: string;
  standard: string;
  isPassed?: boolean;
}

export interface AcceptanceApplication {
  id: string;
  capabilityId: string;
  capabilityName: string;
  status: 'draft' | 'submitted' | 'reviewing' | 'passed' | 'rejected';
  criteria: AcceptanceCriterion[];
  materials: FileItem[];
  launchPlan: string;
  rollbackPlan: string;
  applyTime: string;
  reviewer?: string;
  reviewTime?: string;
  reviewRemark?: string;
}

export interface BillingRecord {
  id: string;
  period: string;
  capabilityId: string;
  capabilityName: string;
  callCount: number;
  unitPrice: number;
  amount: number;
  status: 'pending' | 'paid' | 'overdue' | 'void';
  dueDate: string;
}

export interface QuotaInfo {
  capabilityId: string;
  capabilityName: string;
  totalQuota: number;
  usedQuota: number;
  warningThreshold: number;
}

export interface ServiceRating {
  id: string;
  ticketId: string;
  responseSpeed: number;
  professionalism: number;
  effectiveness: number;
  overall: number;
  tags: string[];
  comment: string;
  replier?: string;
  replyContent?: string;
  createTime: string;
  replyTime?: string;
}
