## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 18 + TypeScript"] --> B["React Router v6 路由"]
        A --> C["Zustand 状态管理"]
        A --> D["Tailwind CSS 3 样式"]
        A --> E["Lucide React 图标"]
    end
    subgraph "数据层"
        F["Mock 数据模块"] --> G["TypeScript 类型定义"]
        F --> H["Store 持久化"]
    end
    subgraph "组件层"
        I["布局组件 (Layout/Sidebar/Header)"]
        J["通用 UI 组件 (Card/Table/Modal/Form)"]
        K["业务组件 (能力卡片/工单列表/评分组件)"]
    end
    subgraph "页面层"
        L["入驻申请 /apply"]
        M["资质审核 /review"]
        N["能力广场 /market"]
        O["接入工单 /tickets"]
        P["测试沙箱 /sandbox"]
        Q["上线验收 /acceptance"]
        R["账单中心 /billing"]
        S["服务评价 /rating"]
    end
    A --> I
    A --> J
    A --> K
    I --> L & M & N & O & P & Q & R & S
    K --> L & M & N & O & P & Q & R & S
    F --> K & L & M & N & O & P & Q & R & S
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5 + Vite@5
- **样式方案**：Tailwind CSS@3.4 + CSS 变量主题
- **路由管理**：react-router-dom@6
- **状态管理**：zustand@4（含 persist 中间件）
- **图标库**：lucide-react@0.344
- **初始化工具**：vite-init（react-ts 模板）
- **后端**：无后端，纯前端 Mock 数据驱动
- **数据方案**：TypeScript 类型 + 本地 Mock 数据 + Zustand Store

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|----------|----------|------|
| `/` | 首页重定向 | 重定向到入驻申请或能力广场（按入驻状态） |
| `/apply` | 入驻申请 | 企业资料填写、联系人、回调配置 |
| `/review` | 资质审核 | 审核进度、材料清单、审核轨迹 |
| `/market` | 能力广场 | 能力分类浏览、详情、申请接入 |
| `/market/:id` | 能力详情 | 单个能力完整信息、权限边界 |
| `/tickets` | 接入工单 | 工单列表、筛选、新建工单 |
| `/tickets/:id` | 工单详情 | 沟通记录、进度更新 |
| `/sandbox` | 测试沙箱 | 环境参数、下载、联调提交 |
| `/acceptance` | 上线验收 | 验收申请列表、验收标准 |
| `/billing` | 账单中心 | 配额、账单明细、续费、能力管理 |
| `/rating` | 服务评价 | 问题反馈、评分、评价记录 |

## 4. 数据模型

### 4.1 核心类型定义

```typescript
// 企业入驻申请
interface EnterpriseApplication {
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

// 联系人
interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
  position: string;
  department: string;
}

// 审核记录
interface ReviewRecord {
  id: string;
  applicationId: string;
  stage: 'material' | 'qualification' | 'contract';
  status: 'pending' | 'pass' | 'reject' | 'supplement';
  operator: string;
  operateTime: string;
  remark: string;
  supplementItems?: string[];
}

// 开放能力
interface OpenCapability {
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

// 接入工单
interface AccessTicket {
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

// 工单消息
interface TicketMessage {
  id: string;
  ticketId: string;
  sender: string;
  senderRole: 'partner' | 'platform';
  content: string;
  attachments: FileItem[];
  sendTime: string;
  isRead: boolean;
}

// 沙箱环境
interface SandboxEnv {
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

// 上线验收申请
interface AcceptanceApplication {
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

// 账单记录
interface BillingRecord {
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

// 服务评价
interface ServiceRating {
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
```

## 5. 目录结构

```
src/
├── components/          # 通用组件
│   ├── layout/          # 布局组件
│   │   ├── AppLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Header.tsx
│   ├── ui/              # 基础 UI 组件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Table.tsx
│   │   ├── Progress.tsx
│   │   ├── Stepper.tsx
│   │   ├── Tabs.tsx
│   │   └── Rating.tsx
│   └── business/        # 业务组件
│       ├── CapabilityCard.tsx
│       ├── TicketList.tsx
│       ├── QuotaCard.tsx
│       └── Timeline.tsx
├── pages/               # 页面组件
│   ├── ApplyPage.tsx
│   ├── ReviewPage.tsx
│   ├── MarketPage.tsx
│   ├── TicketsPage.tsx
│   ├── SandboxPage.tsx
│   ├── AcceptancePage.tsx
│   ├── BillingPage.tsx
│   └── RatingPage.tsx
├── store/               # 状态管理
│   └── useAppStore.ts
├── types/               # 类型定义
│   └── index.ts
├── data/                # Mock 数据
│   └── mockData.ts
├── utils/               # 工具函数
│   └── helpers.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 状态管理设计

Zustand Store 核心状态：

```typescript
interface AppState {
  // 入驻相关
  application: EnterpriseApplication | null;
  reviewRecords: ReviewRecord[];
  // 能力相关
  capabilities: OpenCapability[];
  // 工单相关
  tickets: AccessTicket[];
  activeTicket: AccessTicket | null;
  // 沙箱相关
  sandboxEnvs: SandboxEnv[];
  // 验收相关
  acceptanceApps: AcceptanceApplication[];
  // 账单相关
  billings: BillingRecord[];
  quotas: QuotaInfo[];
  // 评价相关
  ratings: ServiceRating[];
  // 操作方法
  setApplication: (app: EnterpriseApplication) => void;
  submitApplication: () => void;
  createTicket: (ticket: Partial<AccessTicket>) => void;
  submitSandboxResult: (envId: string, data: Partial<SandboxEnv>) => void;
  submitAcceptance: (app: AcceptanceApplication) => void;
  addRating: (rating: ServiceRating) => void;
}
```
