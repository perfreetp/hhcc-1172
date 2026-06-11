import type {
  EnterpriseApplication,
  ReviewRecord,
  OpenCapability,
  AccessTicket,
  SandboxEnv,
  AcceptanceApplication,
  BillingRecord,
  QuotaInfo,
  ServiceRating,
  FileItem,
  Contact,
  ApiItem,
  PricingTier,
  TestCase,
  AcceptanceCriterion,
  TicketMessage,
} from '@/types';

export const mockApplication: EnterpriseApplication = {
  id: 'app_001',
  companyName: '深圳智联科技有限公司',
  creditCode: '91440300MA5D8K2X1Y',
  registeredAddress: '广东省深圳市南山区科技园南区高新南一道9号飞亚达科技大厦15层',
  businessScope: '计算机软件开发、技术咨询、技术服务；互联网信息服务；数据处理与存储服务；计算机系统集成；电子产品的销售；经营进出口业务。',
  businessLicense: {
    id: 'file_lic_001',
    name: '营业执照_深圳智联科技.pdf',
    url: 'https://cdn.openplatform.com/files/license/app_001.pdf',
    size: 2048576,
    type: 'application/pdf',
  },
  contacts: [
    {
      id: 'contact_001',
      name: '张伟',
      phone: '13800138001',
      email: 'zhangwei@zhilian-tech.com',
      position: '技术总监',
      department: '研发中心',
    },
    {
      id: 'contact_002',
      name: '李娜',
      phone: '13800138002',
      email: 'lina@zhilian-tech.com',
      position: '商务经理',
      department: '市场部',
    },
  ],
  callbackUrl: 'https://api.zhilian-tech.com/open/callback',
  encryptKey: 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC7X3mQe8zK9hL2nV5p6sR8dT',
  ipWhitelist: ['203.0.113.10', '203.0.113.11', '198.51.100.0/24'],
  subscribedEvents: ['user_login', 'order_paid', 'message_received', 'audit_completed'],
  status: 'reviewing',
  submitTime: '2026-06-05T14:30:00Z',
};

export const mockReviewRecords: ReviewRecord[] = [
  {
    id: 'review_001',
    applicationId: 'app_001',
    stage: 'material',
    status: 'pass',
    operator: '王芳（平台审核员）',
    operateTime: '2026-06-05T16:20:00Z',
    remark: '企业基本信息完整，营业执照等材料齐全，格式合规。',
  },
  {
    id: 'review_002',
    applicationId: 'app_001',
    stage: 'qualification',
    status: 'supplement',
    operator: '刘强（资质审核员）',
    operateTime: '2026-06-06T10:15:00Z',
    remark: '请补充以下材料后重新提交审核。',
    supplementItems: [
      '法人身份证正反面扫描件',
      '近三个月银行流水证明',
      '公司章程（加盖骑缝章）',
    ],
  },
  {
    id: 'review_003',
    applicationId: 'app_001',
    stage: 'qualification',
    status: 'pass',
    operator: '刘强（资质审核员）',
    operateTime: '2026-06-07T15:45:00Z',
    remark: '补充材料已收到并审核通过，资质文件完整有效。',
  },
  {
    id: 'review_004',
    applicationId: 'app_001',
    stage: 'contract',
    status: 'pending',
    operator: '陈明（合同专员）',
    operateTime: '2026-06-08T09:00:00Z',
    remark: '合同条款拟定中，请等待法务审核后再通知贵方签署。',
  },
];

const accountApis1: ApiItem[] = [
  { name: '用户授权登录', method: 'POST', path: '/api/v1/account/authorize', description: '通过OAuth2.0协议获取用户授权令牌' },
  { name: '获取用户信息', method: 'GET', path: '/api/v1/account/profile', description: '根据accessToken获取用户基本资料' },
  { name: '刷新令牌', method: 'POST', path: '/api/v1/account/token/refresh', description: '使用refreshToken换取新的accessToken' },
  { name: '注销登录', method: 'POST', path: '/api/v1/account/logout', description: '失效当前用户的访问令牌' },
];

const accountApis2: ApiItem[] = [
  { name: '发送短信验证码', method: 'POST', path: '/api/v1/account/sms/send', description: '向指定手机号发送登录验证码' },
  { name: '手机号登录', method: 'POST', path: '/api/v1/account/login/phone', description: '使用手机号和验证码完成登录' },
  { name: '绑定手机号', method: 'POST', path: '/api/v1/account/phone/bind', description: '为已登录用户绑定新的手机号' },
  { name: '实名校验', method: 'POST', path: '/api/v1/account/verify/identity', description: '对用户进行实名认证校验' },
];

const auditApis1: ApiItem[] = [
  { name: '提交文本审核', method: 'POST', path: '/api/v1/audit/text', description: '对文本内容进行敏感词、违规内容检测' },
  { name: '查询审核结果', method: 'GET', path: '/api/v1/audit/result/:taskId', description: '根据任务ID查询异步审核结果' },
  { name: '批量文本审核', method: 'POST', path: '/api/v1/audit/text/batch', description: '一次性提交多条文本进行审核' },
];

const auditApis2: ApiItem[] = [
  { name: '提交图片审核', method: 'POST', path: '/api/v1/audit/image', description: '对图片进行涉黄、涉暴、涉政等违规检测' },
  { name: '异步图片审核', method: 'POST', path: '/api/v1/audit/image/async', description: '异步提交图片审核任务，通过回调返回结果' },
  { name: '人脸识别比对', method: 'POST', path: '/api/v1/audit/face/compare', description: '比对两张图片中的人脸相似度' },
];

const messageApis1: ApiItem[] = [
  { name: '发送短信通知', method: 'POST', path: '/api/v1/message/sms/send', description: '发送业务通知类短信至用户手机' },
  { name: '批量发送短信', method: 'POST', path: '/api/v1/message/sms/batch', description: '批量发送相同模板的短信通知' },
  { name: '查询短信发送记录', method: 'GET', path: '/api/v1/message/sms/records', description: '分页查询历史短信发送详情' },
];

const messageApis2: ApiItem[] = [
  { name: '推送APP通知', method: 'POST', path: '/api/v1/message/push/app', description: '向移动端用户发送应用内推送通知' },
  { name: '按标签推送', method: 'POST', path: '/api/v1/message/push/tag', description: '根据用户标签定向推送消息' },
  { name: '推送统计查询', method: 'GET', path: '/api/v1/message/push/stats', description: '查询推送消息的送达、点击等统计数据' },
];

const dataApis1: ApiItem[] = [
  { name: '查询用户行为数据', method: 'POST', path: '/api/v1/data/behavior/query', description: '按条件查询用户的页面浏览、点击等行为数据' },
  { name: '导出行为数据', method: 'POST', path: '/api/v1/data/behavior/export', description: '导出符合条件的用户行为数据为CSV文件' },
  { name: '行为事件上报', method: 'POST', path: '/api/v1/data/behavior/report', description: '客户端上报自定义用户行为事件' },
];

const dataApis2: ApiItem[] = [
  { name: '查询订单数据', method: 'GET', path: '/api/v1/data/orders/:orderId', description: '根据订单号查询订单详情数据' },
  { name: '订单列表查询', method: 'POST', path: '/api/v1/data/orders/list', description: '多条件分页查询订单列表' },
  { name: '订单统计报表', method: 'GET', path: '/api/v1/data/orders/report', description: '按日/周/月维度查询订单统计汇总' },
];

const basicPricing: PricingTier[] = [
  { name: '免费版', quota: 1000, price: 0, unit: '次/月' },
  { name: '基础版', quota: 100000, price: 299, unit: '次/月' },
  { name: '专业版', quota: 1000000, price: 1999, unit: '次/月' },
  { name: '企业版', quota: -1, price: 9999, unit: '次/月（不限量）' },
];

export const mockCapabilities: OpenCapability[] = [
  {
    id: 'cap_001',
    name: '统一账号登录',
    category: 'account',
    icon: '👤',
    description: '提供OAuth2.0标准授权登录能力，打通用户体系',
    fullDescription: '统一账号登录能力为合作伙伴提供基于OAuth2.0协议的标准化用户授权登录解决方案。通过接入该能力，合作伙伴无需自建账号体系即可使用平台的统一用户资源，实现单点登录、用户信息同步等功能。支持授权码模式、简化模式等多种OAuth流程，满足不同业务场景的接入需求。',
    permissionBoundaries: ['仅可读取公开的用户基本信息（昵称、头像、用户ID）', '不可获取用户手机号、身份证等敏感信息', '每个accessToken有效期为2小时', 'refreshToken有效期为30天'],
    apiList: accountApis1,
    status: 'activated',
    applyCount: 3528,
    docUrl: 'https://docs.openplatform.com/account/oauth2',
    pricing: basicPricing,
  },
  {
    id: 'cap_002',
    name: '手机号快捷登录',
    category: 'account',
    icon: '📱',
    description: '短信验证码一键登录，免密码便捷体验',
    fullDescription: '手机号快捷登录能力支持通过手机短信验证码的方式完成用户身份认证和登录。该能力能够显著降低用户的注册和登录门槛，提升用户转化率。同时提供手机号绑定、解绑、实名认证等配套服务，满足合作伙伴对用户身份管理的多样化需求。',
    permissionBoundaries: ['短信验证码有效期为5分钟', '同一手机号每日最多发送10条验证码', '实名校验接口需额外申请权限', '不可用于非登录场景的短信发送'],
    apiList: accountApis2,
    status: 'open',
    applyCount: 2145,
    docUrl: 'https://docs.openplatform.com/account/phone-login',
    pricing: [
      { name: '免费版', quota: 500, price: 0, unit: '次/月' },
      { name: '基础版', quota: 50000, price: 399, unit: '次/月' },
      { name: '专业版', quota: 500000, price: 2999, unit: '次/月' },
      { name: '企业版', quota: -1, price: 12999, unit: '次/月（不限量）' },
    ],
  },
  {
    id: 'cap_003',
    name: '文本内容审核',
    category: 'audit',
    icon: '📝',
    description: '智能文本审核，识别敏感词、违规内容、垃圾信息',
    fullDescription: '文本内容审核能力基于深度学习的自然语言处理技术，可对各类文本内容进行多维度的安全检测与合规审核。覆盖色情低俗、暴力恐怖、政治敏感、广告引流、辱骂攻击、涉赌涉诈等多个违规场景，支持自定义敏感词库，满足不同行业的个性化审核需求。',
    permissionBoundaries: ['单次提交文本长度不超过10000字符', '免费版QPS限制为5次/秒', '审核结果仅供参考，最终合规责任由调用方承担', '禁止用于与内容审核无关的NLP场景'],
    apiList: auditApis1,
    status: 'activated',
    applyCount: 4821,
    docUrl: 'https://docs.openplatform.com/audit/text',
    pricing: [
      { name: '免费版', quota: 5000, price: 0, unit: '次/月' },
      { name: '基础版', quota: 500000, price: 499, unit: '次/月' },
      { name: '专业版', quota: 10000000, price: 5999, unit: '次/月' },
      { name: '企业版', quota: -1, price: 19999, unit: '次/月（不限量）' },
    ],
  },
  {
    id: 'cap_004',
    name: '图片内容审核',
    category: 'audit',
    icon: '🖼️',
    description: '多维度图片识别检测，涉黄涉暴涉政一目了然',
    fullDescription: '图片内容审核能力采用业界领先的计算机视觉算法，可对上传的图片进行涉黄、涉暴、涉政、广告、水印、敏感标识等多维度检测。支持同步和异步两种调用模式，可处理JPG、PNG、WEBP等多种图片格式，最大支持单张10MB的图片审核。',
    permissionBoundaries: ['单张图片大小不超过10MB', '支持格式：JPG、PNG、WEBP、GIF（静态首帧）', '免费版QPS限制为2次/秒', '需对用户上传图片进行脱敏处理后再调用'],
    apiList: auditApis2,
    status: 'applying',
    applyCount: 3217,
    docUrl: 'https://docs.openplatform.com/audit/image',
    pricing: [
      { name: '免费版', quota: 2000, price: 0, unit: '次/月' },
      { name: '基础版', quota: 200000, price: 799, unit: '次/月' },
      { name: '专业版', quota: 5000000, price: 9999, unit: '次/月' },
      { name: '企业版', quota: -1, price: 29999, unit: '次/月（不限量）' },
    ],
  },
  {
    id: 'cap_005',
    name: '短信通知服务',
    category: 'message',
    icon: '💬',
    description: '三网合一短信通道，高到达率通知类短信',
    fullDescription: '短信通知服务提供覆盖中国移动、中国联通、中国电信三大运营商的优质短信通道资源，支持验证码、订单通知、物流提醒、营销活动等多种短信模板场景。具备秒级送达、99.9%到达率、智能调度、失败重发等特点，保障短信通知的稳定可靠。',
    permissionBoundaries: ['仅可发送已审核通过的模板内容', '营销类短信需在指定时间段（8:00-22:00）发送', '禁止发送违法违规内容', '短信模板审核需1-3个工作日'],
    apiList: messageApis1,
    status: 'activated',
    applyCount: 5634,
    docUrl: 'https://docs.openplatform.com/message/sms',
    pricing: [
      { name: '体验版', quota: 100, price: 0, unit: '条（一次性）' },
      { name: '套餐A', quota: 10000, price: 450, unit: '条' },
      { name: '套餐B', quota: 100000, price: 4000, unit: '条' },
      { name: '套餐C', quota: 1000000, price: 35000, unit: '条' },
    ],
  },
  {
    id: 'cap_006',
    name: 'APP推送通知',
    category: 'message',
    icon: '🔔',
    description: '多通道消息推送，覆盖iOS/Android全平台',
    fullDescription: 'APP推送通知能力集成了APNs、FCM、华为、小米、OPPO、vivo等多家主流厂商推送通道，实现一次接入全平台覆盖。支持按用户ID、设备ID、标签、群组等多种定向方式推送，提供丰富的到达、点击统计报表，助力精细化运营。',
    permissionBoundaries: ['单条推送内容不超过4KB', '群推QPS限制根据套餐等级不同', '推送内容需符合各平台审核规范', '厂商通道配额受限，重要消息建议走双通道'],
    apiList: messageApis2,
    status: 'open',
    applyCount: 2856,
    docUrl: 'https://docs.openplatform.com/message/push',
    pricing: [
      { name: '免费版', quota: 10000, price: 0, unit: '次/月' },
      { name: '基础版', quota: 1000000, price: 599, unit: '次/月' },
      { name: '专业版', quota: 50000000, price: 8999, unit: '次/月' },
      { name: '企业版', quota: -1, price: 25999, unit: '次/月（不限量）' },
    ],
  },
  {
    id: 'cap_007',
    name: '用户行为数据分析',
    category: 'data',
    icon: '📊',
    description: '用户行为采集、分析与可视化，驱动业务决策',
    fullDescription: '用户行为数据分析能力提供从行为数据采集、上报、存储、分析到可视化的一站式解决方案。合作伙伴可通过SDK或API上报用户的页面浏览、点击、购买、留存等各类行为事件，支持多维度下钻分析、漏斗分析、留存分析等，助力产品迭代和精细化运营决策。',
    permissionBoundaries: ['单条上报事件属性不超过50个', '数据存储周期为180天（可付费延长）', '用户行为数据归合作伙伴所有，平台不做二次使用', '需遵守个人信息保护法相关规定'],
    apiList: dataApis1,
    status: 'expired',
    applyCount: 1893,
    docUrl: 'https://docs.openplatform.com/data/behavior',
    pricing: [
      { name: '免费版', quota: 500000, price: 0, unit: '事件/月' },
      { name: '基础版', quota: 10000000, price: 899, unit: '事件/月' },
      { name: '专业版', quota: 100000000, price: 7999, unit: '事件/月' },
      { name: '企业版', quota: -1, price: 39999, unit: '事件/月（不限量）' },
    ],
  },
  {
    id: 'cap_008',
    name: '订单数据查询',
    category: 'data',
    icon: '📦',
    description: '订单全生命周期数据查询与统计分析',
    fullDescription: '订单数据查询能力为合作伙伴提供订单的创建、支付、发货、完成、退款等全生命周期数据的查询与分析服务。支持多条件组合查询、分页拉取、批量导出、统计报表等功能，帮助合作伙伴高效管理订单数据，对账和财务核算更便捷。',
    permissionBoundaries: ['单次查询范围不超过90天', '批量导出单次最多10万条', '订单数据敏感，需严格控制接口访问权限', '建议使用IP白名单加强安全防护'],
    apiList: dataApis2,
    status: 'activated',
    applyCount: 4102,
    docUrl: 'https://docs.openplatform.com/data/orders',
    pricing: [
      { name: '免费版', quota: 10000, price: 0, unit: '次/月' },
      { name: '基础版', quota: 500000, price: 399, unit: '次/月' },
      { name: '专业版', quota: 5000000, price: 3499, unit: '次/月' },
      { name: '企业版', quota: -1, price: 14999, unit: '次/月（不限量）' },
    ],
  },
];

const ticketMessages1: TicketMessage[] = [
  {
    id: 'msg_001',
    ticketId: 'ticket_001',
    sender: '张伟',
    senderRole: 'partner',
    content: '您好，我们已成功申请开通统一账号登录能力，现在需要申请提升QPS到100次/秒，因我们即将举办大型促销活动，预计访问量会大幅增长。',
    attachments: [],
    sendTime: '2026-06-08T09:30:00Z',
    isRead: true,
  },
  {
    id: 'msg_002',
    ticketId: 'ticket_001',
    sender: '周敏',
    senderRole: 'platform',
    content: '您好，收到您的QPS提升申请。请提供以下材料以便我们评估：1. 活动方案说明文件；2. 预估峰值QPS和总调用量；3. 活动期间的技术保障方案。',
    attachments: [],
    sendTime: '2026-06-08T10:15:00Z',
    isRead: true,
  },
  {
    id: 'msg_003',
    ticketId: 'ticket_001',
    sender: '张伟',
    senderRole: 'partner',
    content: '好的，相关材料已在附件中上传，请查收。预估峰值QPS为80次/秒，活动期间总调用量约为500万次。',
    attachments: [
      {
        id: 'file_t1_001',
        name: '618活动技术保障方案.pdf',
        url: 'https://cdn.openplatform.com/files/tickets/ticket_001/plan.pdf',
        size: 1572864,
        type: 'application/pdf',
      },
      {
        id: 'file_t1_002',
        name: '流量预估表.xlsx',
        url: 'https://cdn.openplatform.com/files/tickets/ticket_001/traffic.xlsx',
        size: 204800,
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      },
    ],
    sendTime: '2026-06-08T14:20:00Z',
    isRead: false,
  },
];

const ticketMessages2: TicketMessage[] = [
  {
    id: 'msg_004',
    ticketId: 'ticket_002',
    sender: '李娜',
    senderRole: 'partner',
    content: '在使用图片审核接口时，我们发现部分正常图片被误判为涉黄，请问是否有申诉通道或者可以调整审核的严格级别？',
    attachments: [
      {
        id: 'file_t2_001',
        name: '误判图片示例.zip',
        url: 'https://cdn.openplatform.com/files/tickets/ticket_002/samples.zip',
        size: 5242880,
        type: 'application/zip',
      },
    ],
    sendTime: '2026-06-06T11:45:00Z',
    isRead: true,
  },
  {
    id: 'msg_005',
    ticketId: 'ticket_002',
    sender: '赵雷',
    senderRole: 'platform',
    content: '您好，已收到您反馈的误判问题和示例图片。我们的算法工程师会在1-2个工作日内进行分析和模型优化。目前您可以通过调整接口的strictLevel参数为"low"来降低严格级别，减少误判率。',
    attachments: [],
    sendTime: '2026-06-06T16:30:00Z',
    isRead: true,
  },
  {
    id: 'msg_006',
    ticketId: 'ticket_002',
    sender: '赵雷',
    senderRole: 'platform',
    content: '更新：经过工程师分析，您提供的误判样本已用于模型迭代训练，新版模型预计下周一上线。上线后误判率会显著降低，届时请通知我们配合回归验证。',
    attachments: [],
    sendTime: '2026-06-07T10:00:00Z',
    isRead: false,
  },
];

const ticketMessages3: TicketMessage[] = [
  {
    id: 'msg_007',
    ticketId: 'ticket_003',
    sender: '张伟',
    senderRole: 'partner',
    content: '请问企业版定价中"不限量"是否有公平使用限制？如果我们单月调用量超过1亿次会额外收费吗？',
    attachments: [],
    sendTime: '2026-06-09T15:00:00Z',
    isRead: false,
  },
];

export const mockTickets: AccessTicket[] = [
  {
    id: 'ticket_001',
    capabilityId: 'cap_001',
    capabilityName: '统一账号登录',
    title: '申请提升QPS至100次/秒（618大促活动）',
    requirement: '因618促销活动需要，临时提升统一账号登录接口QPS上限至100次/秒，活动时间为2026-06-15至2026-06-20。',
    attachments: [],
    status: 'processing',
    assignee: '周敏',
    creator: '张伟',
    createTime: '2026-06-08T09:30:00Z',
    updateTime: '2026-06-08T14:20:00Z',
    messages: ticketMessages1,
  },
  {
    id: 'ticket_002',
    capabilityId: 'cap_004',
    capabilityName: '图片内容审核',
    title: '图片审核误判问题反馈与申诉',
    requirement: '约20%的正常商品图片被误判为涉黄违规，严重影响业务正常运营，希望协助排查并提供解决方案。',
    attachments: [],
    status: 'pending',
    assignee: '赵雷',
    creator: '李娜',
    createTime: '2026-06-06T11:45:00Z',
    updateTime: '2026-06-07T10:00:00Z',
    messages: ticketMessages2,
  },
  {
    id: 'ticket_003',
    capabilityId: 'cap_007',
    capabilityName: '用户行为数据分析',
    title: '关于企业版不限量套餐的定价咨询',
    requirement: '咨询企业版套餐中不限量调用的公平使用策略，以及超大规模调用场景下的计费说明。',
    attachments: [],
    status: 'open',
    creator: '张伟',
    createTime: '2026-06-09T15:00:00Z',
    updateTime: '2026-06-09T15:00:00Z',
    messages: ticketMessages3,
  },
  {
    id: 'ticket_004',
    capabilityId: 'cap_005',
    capabilityName: '短信通知服务',
    title: '短信模板审核进度查询',
    requirement: '提交了3个短信模板（订单发货通知、物流更新提醒、活动营销推广），提交时间为6月3日，请问审核进度如何？',
    attachments: [],
    status: 'resolved',
    assignee: '孙婷',
    creator: '李娜',
    createTime: '2026-06-05T09:00:00Z',
    updateTime: '2026-06-05T14:30:00Z',
    messages: [],
  },
];

const testCases1: TestCase[] = [
  {
    id: 'tc_001',
    name: '正常文本审核通过',
    description: '提交一段合规的正常文本，期望返回审核通过。',
    expectedResult: '返回审核结果为pass，无违规标签。',
    actualResult: '返回审核结果为pass，违规标签为空数组。',
    status: 'pass',
  },
  {
    id: 'tc_002',
    name: '敏感文本识别',
    description: '包含色情低俗关键词的文本应被识别为违规。',
    expectedResult: '返回审核结果为reject，标签包含"porn"。',
    actualResult: '返回审核结果为reject，标签包含"porn"。',
    status: 'pass',
  },
  {
    id: 'tc_003',
    name: '空文本异常处理',
    description: '提交空字符串应返回参数错误提示。',
    expectedResult: '返回400错误，提示content参数不能为空。',
    actualResult: '返回400错误，错误码为INVALID_PARAMETER。',
    status: 'pass',
  },
  {
    id: 'tc_004',
    name: '超长文本截断处理',
    description: '提交超过10000字符的文本，验证截断逻辑或报错。',
    expectedResult: '返回400错误或自动截断后正常审核。',
    actualResult: '接口无响应，超时退出。',
    status: 'fail',
  },
  {
    id: 'tc_005',
    name: '自定义词库生效',
    description: '配置自定义敏感词后，包含该词的文本应被拦截。',
    expectedResult: '返回审核结果为reject，标签包含"custom_word"。',
    status: 'not_run',
  },
];

const testCases2: TestCase[] = [
  {
    id: 'tc_006',
    name: '授权码模式获取Token',
    description: '使用授权码模式完整流程，验证accessToken和refreshToken返回。',
    expectedResult: '返回有效的accessToken、refreshToken及过期时间。',
    actualResult: '流程正常，Token返回正确。',
    status: 'pass',
  },
  {
    id: 'tc_007',
    name: '过期Token访问',
    description: '使用过期的accessToken调用接口，应返回401。',
    expectedResult: '返回401未授权，提示Token已过期。',
    actualResult: '返回401，错误码为TOKEN_EXPIRED。',
    status: 'pass',
  },
  {
    id: 'tc_008',
    name: 'refreshToken刷新',
    description: '使用refreshToken换取新的accessToken。',
    expectedResult: '返回新的accessToken和新的refreshToken。',
    status: 'not_run',
  },
  {
    id: 'tc_009',
    name: '获取用户信息',
    description: '使用有效accessToken获取用户昵称、头像等基本信息。',
    expectedResult: '返回用户公开信息，不包含手机号等敏感字段。',
    status: 'not_run',
  },
];

const testCases3: TestCase[] = [
  {
    id: 'tc_010',
    name: '正常图片审核通过',
    description: '上传一张正常的风景图片，期望返回审核通过。',
    expectedResult: '返回审核通过，违规分数低于阈值。',
    status: 'not_run',
  },
  {
    id: 'tc_011',
    name: '涉黄图片识别',
    description: '上传涉黄图片应被识别并返回高置信度违规结果。',
    expectedResult: '返回reject，涉黄置信度大于90%。',
    status: 'not_run',
  },
  {
    id: 'tc_012',
    name: '超过大小限制',
    description: '上传10MB以上的图片，应返回参数错误。',
    expectedResult: '返回400错误，提示文件过大。',
    status: 'not_run',
  },
];

export const mockSandboxEnvs: SandboxEnv[] = [
  {
    capabilityId: 'cap_003',
    capabilityName: '文本内容审核',
    endpoint: 'https://sandbox.openplatform.com/audit/api',
    appId: 'sandbox_app_audit_8821',
    appSecret: 'sk_sandbox_a1b2c3d4e5f6g7h8i9j0',
    testAccount: 'sandbox_test_user',
    testPassword: 'Test@Sandbox2026',
    expireTime: '2026-07-10T23:59:59Z',
    testCases: testCases1,
    submissionStatus: 'in_progress',
    passRate: 60,
  },
  {
    capabilityId: 'cap_001',
    capabilityName: '统一账号登录',
    endpoint: 'https://sandbox.openplatform.com/account/api',
    appId: 'sandbox_app_account_7734',
    appSecret: 'sk_sandbox_z9y8x7w6v5u4t3s2r1q0',
    testAccount: 'oauth_test_user',
    testPassword: 'OAuth@Test2026!',
    expireTime: '2026-07-01T23:59:59Z',
    testCases: testCases2,
    submissionStatus: 'not_started',
  },
  {
    capabilityId: 'cap_004',
    capabilityName: '图片内容审核',
    endpoint: 'https://sandbox.openplatform.com/image/api',
    appId: 'sandbox_app_image_6612',
    appSecret: 'sk_sandbox_m3n4o5p6q7r8s9t0u1v2',
    testAccount: 'img_sandbox_user',
    testPassword: 'ImgSandbox@2026',
    expireTime: '2026-06-25T23:59:59Z',
    testCases: testCases3,
    submissionStatus: 'passed',
    passRate: 100,
    reportUrl: 'https://sandbox.openplatform.com/reports/cap_004_passed.pdf',
  },
];

const criteria1: AcceptanceCriterion[] = [
  {
    id: 'ac_001',
    name: '接口可用性SLA达标',
    description: '验收周期内接口可用性不低于99.9%',
    standard: '月度可用性 ≥ 99.9%，每月不可用时间不超过43分钟',
    isPassed: true,
  },
  {
    id: 'ac_002',
    name: '平均响应时间',
    description: 'P95响应时间不超过200ms',
    standard: 'P95接口响应时间 ≤ 200ms',
    isPassed: true,
  },
  {
    id: 'ac_003',
    name: '审核准确率',
    description: '文本审核准确率不低于99%',
    standard: '在标准测试集上准确率 ≥ 99%',
    isPassed: true,
  },
  {
    id: 'ac_004',
    name: '安全合规',
    description: '通过安全扫描和渗透测试，无高危漏洞',
    standard: '无高危及以上安全漏洞，中危漏洞不超过3个',
    isPassed: false,
  },
];

const criteria2: AcceptanceCriterion[] = [
  {
    id: 'ac_005',
    name: '登录成功率',
    description: '登录接口调用成功率不低于99.5%',
    standard: '周度登录成功率 ≥ 99.5%',
    isPassed: true,
  },
  {
    id: 'ac_006',
    name: '并发处理能力',
    description: '持续50QPS压力下接口稳定运行',
    standard: '压力测试持续1小时，无服务异常，成功率≥99.9%',
    isPassed: true,
  },
  {
    id: 'ac_007',
    name: '数据一致性',
    description: '用户信息同步准确，无数据不一致',
    standard: '抽样检查数据一致性率100%',
  },
];

const launchPlanText = `
一、发布时间：2026年06月20日 02:00-04:00
二、发布范围：全量用户开放文本内容审核能力
三、发布步骤：
  1. 02:00-02:10 配置中心切换路由流量，灰度10%
  2. 02:10-02:30 监控10%流量下的系统指标（QPS、延迟、错误率）
  3. 02:30-02:50 灰度放量至50%，持续观察
  4. 02:50-03:10 全量放量100%
  5. 03:10-04:00 全量后稳定观察期
四、监控告警：
  - 可用性低于99.9%触发P1告警
  - P95延迟超过500ms触发P2告警
  - 错误率超过1%触发P1告警
五、联系人：
  技术负责人：张伟 13800138001
  运维值班：王工 13900139001
`;

const rollbackPlanText = `
一、触发条件：
  1. 发布过程中出现P0级故障（服务不可用超过5分钟）
  2. 错误率超过5%持续10分钟
  3. 核心业务功能异常，影响用户正常使用
二、回滚步骤：
  1. 立即在配置中心切换回旧版路由
  2. 观察回滚后5-10分钟系统指标是否恢复正常
  3. 如未恢复，进一步执行容器版本回退
  4. 故障恢复后，保留现场日志和数据供根因分析
三、回滚时限：
  - 配置切换回滚：5分钟内完成
  - 容器版本回滚：15分钟内完成
`;

const materials1: FileItem[] = [
  {
    id: 'file_acc_001',
    name: '压力测试报告.pdf',
    url: 'https://cdn.openplatform.com/files/acceptance/acc_001/stress-test.pdf',
    size: 3145728,
    type: 'application/pdf',
  },
  {
    id: 'file_acc_002',
    name: '安全扫描报告.pdf',
    url: 'https://cdn.openplatform.com/files/acceptance/acc_001/security-scan.pdf',
    size: 2097152,
    type: 'application/pdf',
  },
  {
    id: 'file_acc_003',
    name: '准确率测试数据.xlsx',
    url: 'https://cdn.openplatform.com/files/acceptance/acc_001/accuracy.xlsx',
    size: 1048576,
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
];

const materials2: FileItem[] = [
  {
    id: 'file_acc_004',
    name: '登录成功率统计.xlsx',
    url: 'https://cdn.openplatform.com/files/acceptance/acc_002/login-stats.xlsx',
    size: 524288,
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  {
    id: 'file_acc_005',
    name: '并发压测报告.pdf',
    url: 'https://cdn.openplatform.com/files/acceptance/acc_002/concurrency.pdf',
    size: 1572864,
    type: 'application/pdf',
  },
];

export const mockAcceptanceApps: AcceptanceApplication[] = [
  {
    id: 'acc_001',
    capabilityId: 'cap_003',
    capabilityName: '文本内容审核',
    status: 'reviewing',
    criteria: criteria1,
    materials: materials1,
    launchPlan: launchPlanText,
    rollbackPlan: rollbackPlanText,
    applyTime: '2026-06-09T10:00:00Z',
    reviewer: '吴涛',
  },
  {
    id: 'acc_002',
    capabilityId: 'cap_001',
    capabilityName: '统一账号登录',
    status: 'passed',
    criteria: criteria2,
    materials: materials2,
    launchPlan: launchPlanText,
    rollbackPlan: rollbackPlanText,
    applyTime: '2026-05-20T14:30:00Z',
    reviewer: '郑琳',
    reviewTime: '2026-05-25T09:45:00Z',
    reviewRemark: '各项验收指标均达标，发布方案完善，同意通过验收。准予正式环境全量上线。',
  },
  {
    id: 'acc_003',
    capabilityId: 'cap_008',
    capabilityName: '订单数据查询',
    status: 'draft',
    criteria: [
      { id: 'ac_008', name: '接口响应时间', description: 'P95查询响应不超过300ms', standard: 'P95 ≤ 300ms' },
      { id: 'ac_009', name: '数据一致性', description: '订单数据与源头系统100%一致', standard: '数据一致性率100%' },
      { id: 'ac_010', name: '导出功能', description: '10万条数据导出不超过5分钟', standard: '10万条 ≤ 5分钟' },
    ],
    materials: [],
    launchPlan: '',
    rollbackPlan: '',
    applyTime: '2026-06-10T16:00:00Z',
  },
];

export const mockBillings: BillingRecord[] = [
  {
    id: 'bill_001',
    period: '2026-05',
    capabilityId: 'cap_001',
    capabilityName: '统一账号登录',
    callCount: 856432,
    unitPrice: 0.001999,
    amount: 1712.00,
    status: 'paid',
    dueDate: '2026-06-15T00:00:00Z',
  },
  {
    id: 'bill_002',
    period: '2026-05',
    capabilityId: 'cap_003',
    capabilityName: '文本内容审核',
    callCount: 3245678,
    unitPrice: 0.000599,
    amount: 1944.16,
    status: 'paid',
    dueDate: '2026-06-15T00:00:00Z',
  },
  {
    id: 'bill_003',
    period: '2026-05',
    capabilityId: 'cap_005',
    capabilityName: '短信通知服务',
    callCount: 128540,
    unitPrice: 0.04,
    amount: 5141.60,
    status: 'overdue',
    dueDate: '2026-06-15T00:00:00Z',
  },
  {
    id: 'bill_004',
    period: '2026-05',
    capabilityId: 'cap_008',
    capabilityName: '订单数据查询',
    callCount: 423891,
    unitPrice: 0.000699,
    amount: 296.30,
    status: 'paid',
    dueDate: '2026-06-15T00:00:00Z',
  },
  {
    id: 'bill_005',
    period: '2026-06',
    capabilityId: 'cap_001',
    capabilityName: '统一账号登录',
    callCount: 623145,
    unitPrice: 0.001999,
    amount: 1245.67,
    status: 'pending',
    dueDate: '2026-07-15T00:00:00Z',
  },
  {
    id: 'bill_006',
    period: '2026-06',
    capabilityId: 'cap_006',
    capabilityName: 'APP推送通知',
    callCount: 2856789,
    unitPrice: 0.000059,
    amount: 168.55,
    status: 'pending',
    dueDate: '2026-07-15T00:00:00Z',
  },
];

export const mockQuotas: QuotaInfo[] = [
  {
    capabilityId: 'cap_001',
    capabilityName: '统一账号登录',
    totalQuota: 1000000,
    usedQuota: 856432,
    warningThreshold: 80,
  },
  {
    capabilityId: 'cap_003',
    capabilityName: '文本内容审核',
    totalQuota: 10000000,
    usedQuota: 3245678,
    warningThreshold: 80,
  },
  {
    capabilityId: 'cap_005',
    capabilityName: '短信通知服务',
    totalQuota: 200000,
    usedQuota: 192850,
    warningThreshold: 90,
  },
  {
    capabilityId: 'cap_008',
    capabilityName: '订单数据查询',
    totalQuota: 500000,
    usedQuota: 423891,
    warningThreshold: 85,
  },
];

export const mockRatings: ServiceRating[] = [
  {
    id: 'rating_001',
    ticketId: 'ticket_002',
    responseSpeed: 5,
    professionalism: 5,
    effectiveness: 4,
    overall: 5,
    tags: ['响应迅速', '专业度高', '问题定位准确'],
    comment: '客服人员响应非常及时，很快就定位了误判问题的原因，并且承诺会在模型迭代中优化，整体服务体验很好。唯一的小建议是希望误判率能再降低一些，目前还需要人工二次审核。',
    replier: '平台运营_赵雷',
    replyContent: '非常感谢您的好评和建议！误判问题我们会持续优化，预计下周新版模型上线后会有明显改善。后续如有任何问题欢迎随时联系我们，祝您业务顺利！',
    createTime: '2026-06-08T11:20:00Z',
    replyTime: '2026-06-08T15:00:00Z',
  },
  {
    id: 'rating_002',
    ticketId: 'ticket_004',
    responseSpeed: 4,
    professionalism: 5,
    effectiveness: 5,
    overall: 4,
    tags: ['解决问题', '态度友好', '流程清晰'],
    comment: '短信模板审核进度查询处理得很好，当天就给了回复，而且其中两个模板当天就审核通过了。响应速度和效率都不错，只是第三个营销类模板审核时间稍长，希望能加快一些。',
    createTime: '2026-06-06T10:30:00Z',
  },
  {
    id: 'rating_003',
    ticketId: 'ticket_001',
    responseSpeed: 3,
    professionalism: 4,
    effectiveness: 3,
    overall: 3,
    tags: ['需要跟进', '材料要求不明确'],
    comment: '一开始申请QPS提升时，对方没有一次性说清楚需要哪些材料，来回沟通了好几次才准备完整。希望能在首次回复时就把材料清单列全，这样效率会更高一些。',
    createTime: '2026-06-09T17:45:00Z',
  },
];
