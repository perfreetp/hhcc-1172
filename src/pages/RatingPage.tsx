import { useState } from 'react';
import {
  Receipt,
  Download,
  CreditCard,
  CheckCircle,
  XCircle,
  AlertCircle,
  Star,
  FileText,
  User,
  Clock,
  ChevronDown,
  Upload,
  Plus,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

type RatingTab = 'feedback' | 'progress' | 'satisfaction' | 'records';
type IssueType = 'technical' | 'product' | 'fee' | 'account';
type SeverityLevel = 'low' | 'medium' | 'high' | 'urgent';
type TicketStatus = 'open' | 'processing' | 'pending' | 'resolved' | 'closed';

const issueTypeMap: Record<IssueType, string> = {
  technical: '技术问题',
  product: '产品建议',
  fee: '费用疑问',
  account: '账号问题',
};

const severityMap: Record<SeverityLevel, { label: string; className: string }> = {
  low: { label: '低', className: 'bg-slate-100 text-slate-700 border-slate-200' },
  medium: { label: '中', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  high: { label: '高', className: 'bg-orange-100 text-orange-700 border-orange-200' },
  urgent: { label: '紧急', className: 'bg-red-100 text-red-700 border-red-200' },
};

const ticketStatusMap: Record<TicketStatus, { label: string; className: string }> = {
  open: { label: '待处理', className: 'bg-slate-100 text-slate-700' },
  processing: { label: '处理中', className: 'bg-blue-100 text-blue-700' },
  pending: { label: '待跟进', className: 'bg-yellow-100 text-yellow-700' },
  resolved: { label: '已解决', className: 'bg-green-100 text-green-700' },
  closed: { label: '已关闭', className: 'bg-gray-100 text-gray-700' },
};

const quickTags = [
  '响应及时',
  '专业高效',
  '态度友好',
  '耐心解答',
  '方案可行',
  '超出预期',
];

const ratingDimensions = [
  { key: 'responseSpeed', label: '响应速度', desc: '客服响应的及时性' },
  { key: 'professionalism', label: '专业程度', desc: '问题解答的专业度' },
  { key: 'effectiveness', label: '解决效果', desc: '问题最终的解决情况' },
  { key: 'overall', label: '服务态度', desc: '整体服务体验感受' },
] as const;

type RatingDimensionKey = (typeof ratingDimensions)[number]['key'];

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function StarRating({
  value,
  onChange,
  size = 'md',
  readonly = false,
  showValue = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
  showValue?: boolean;
}) {
  const [hover, setHover] = useState<number>(0);
  const display = readonly ? value : hover || value;

  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={readonly}
          onClick={() => !readonly && onChange?.(i)}
          onMouseEnter={() => !readonly && setHover(i)}
          onMouseLeave={() => !readonly && setHover(0)}
          className={cn(
            'transition-all duration-200',
            !readonly && 'cursor-pointer hover:scale-110',
            readonly && 'cursor-default'
          )}
        >
          <Star
            className={cn(
              sizeMap[size],
              'transition-colors duration-200',
              i <= display
                ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_1px_2px_rgba(250,204,21,0.3)]'
                : 'text-slate-300 hover:text-slate-400'
            )}
          />
        </button>
      ))}
      {showValue && (
        <span className="ml-2 text-sm font-bold text-yellow-600">{value.toFixed(1)}</span>
      )}
    </div>
  );
}

export default function RatingPage() {
  const { tickets, ratings, addRating } = useAppStore();
  const [activeTab, setActiveTab] = useState<RatingTab>('feedback');
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);

  const [issueType, setIssueType] = useState<IssueType>('technical');
  const [issueTypeOpen, setIssueTypeOpen] = useState(false);
  const [severity, setSeverity] = useState<SeverityLevel>('medium');
  const [description, setDescription] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);

  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [ticketDropdownOpen, setTicketDropdownOpen] = useState(false);
  const [ratingScores, setRatingScores] = useState<Record<RatingDimensionKey, number>>({
    responseSpeed: 0,
    professionalism: 0,
    effectiveness: 0,
    overall: 0,
  });
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [ratingComment, setRatingComment] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const resolvedTickets = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed');

  const tabs: { key: RatingTab; label: string; icon: React.ReactNode }[] = [
    { key: 'feedback', label: '问题反馈', icon: <AlertCircle className="w-4 h-4" /> },
    { key: 'progress', label: '处理进度', icon: <Clock className="w-4 h-4" /> },
    { key: 'satisfaction', label: '满意度评价', icon: <Star className="w-4 h-4" /> },
    { key: 'records', label: '评价记录', icon: <FileText className="w-4 h-4" /> },
  ];

  const handleFileUpload = () => {
    const newFiles = [
      `screenshot_${Date.now()}_1.png`,
      `screenshot_${Date.now()}_2.png`,
    ];
    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (fileName: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f !== fileName));
  };

  const submitFeedback = () => {
    if (!description.trim()) return;
    alert('问题反馈已提交！工单号：FB-' + Date.now());
    setDescription('');
    setUploadedFiles([]);
    setSeverity('medium');
    setIssueType('technical');
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const setScore = (key: RatingDimensionKey, value: number) => {
    setRatingScores((prev) => ({ ...prev, [key]: value }));
  };

  const submitRating = () => {
    if (!selectedTicketId) return;
    const hasZeroScore = Object.values(ratingScores).some((v) => v === 0);
    if (hasZeroScore) {
      alert('请完成所有维度的打分');
      return;
    }

    addRating({
      ticketId: selectedTicketId,
      responseSpeed: ratingScores.responseSpeed,
      professionalism: ratingScores.professionalism,
      effectiveness: ratingScores.effectiveness,
      overall: ratingScores.overall,
      tags: selectedTags,
      comment: ratingComment,
    });

    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setSelectedTicketId('');
      setRatingScores({ responseSpeed: 0, professionalism: 0, effectiveness: 0, overall: 0 });
      setSelectedTags([]);
      setRatingComment('');
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Star className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">服务评价</h1>
              <p className="text-sm text-slate-500">反馈问题、跟踪进度、评价服务</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-6">
          <div className="border-b border-slate-200 px-6">
            <div className="flex gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'group relative flex items-center gap-2 px-5 py-4 text-sm font-medium transition-all duration-300',
                    activeTab === tab.key
                      ? 'text-blue-600'
                      : 'text-slate-500 hover:text-slate-700'
                  )}
                >
                  {tab.icon}
                  {tab.label}
                  {activeTab === tab.key && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full animate-[slideIn_0.3s_ease-out]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'feedback' && (
              <div className="max-w-3xl">
                <h2 className="text-lg font-bold text-slate-900 mb-6">提交问题反馈</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                      问题类型
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="relative">
                      <button
                        onClick={() => setIssueTypeOpen(!issueTypeOpen)}
                        className="w-full flex items-center justify-between px-4 py-3 border border-slate-200 rounded-xl bg-white hover:border-slate-300 hover:bg-slate-50 transition-all duration-200"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                            {issueType === 'technical' && <Zap className="w-4 h-4 text-blue-600" />}
                            {issueType === 'product' && <TrendingUp className="w-4 h-4 text-blue-600" />}
                            {issueType === 'fee' && <CreditCard className="w-4 h-4 text-blue-600" />}
                            {issueType === 'account' && <User className="w-4 h-4 text-blue-600" />}
                          </div>
                          <span className="text-sm font-medium text-slate-800">
                            {issueTypeMap[issueType]}
                          </span>
                        </div>
                        <ChevronDown className={cn('w-4 h-4 text-slate-500 transition-transform duration-200', issueTypeOpen && 'rotate-180')} />
                      </button>
                      {issueTypeOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden">
                          {(Object.keys(issueTypeMap) as IssueType[]).map((key) => (
                            <button
                              key={key}
                              onClick={() => {
                                setIssueType(key);
                                setIssueTypeOpen(false);
                              }}
                              className={cn(
                                'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors duration-150',
                                issueType === key
                                  ? 'bg-blue-50 text-blue-600'
                                  : 'text-slate-700 hover:bg-slate-50'
                              )}
                            >
                              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                                {key === 'technical' && <Zap className="w-4 h-4 text-slate-600" />}
                                {key === 'product' && <TrendingUp className="w-4 h-4 text-slate-600" />}
                                {key === 'fee' && <CreditCard className="w-4 h-4 text-slate-600" />}
                                {key === 'account' && <User className="w-4 h-4 text-slate-600" />}
                              </div>
                              <span className="text-sm font-medium">{issueTypeMap[key]}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                      严重程度
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {(Object.keys(severityMap) as SeverityLevel[]).map((level) => (
                        <label
                          key={level}
                          className={cn(
                            'relative flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all duration-200',
                            severity === level
                              ? level === 'urgent'
                                ? 'border-red-500 bg-red-50 shadow-md shadow-red-500/10'
                                : level === 'high'
                                ? 'border-orange-500 bg-orange-50 shadow-md shadow-orange-500/10'
                                : level === 'medium'
                                ? 'border-blue-500 bg-blue-50 shadow-md shadow-blue-500/10'
                                : 'border-slate-400 bg-slate-50'
                              : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                          )}
                        >
                          <input
                            type="radio"
                            name="severity"
                            value={level}
                            checked={severity === level}
                            onChange={() => setSeverity(level)}
                            className="sr-only"
                          />
                          <div
                            className={cn(
                              'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors',
                              severity === level
                                ? level === 'urgent'
                                  ? 'border-red-500'
                                  : level === 'high'
                                  ? 'border-orange-500'
                                  : level === 'medium'
                                  ? 'border-blue-500'
                                  : 'border-slate-500'
                                : 'border-slate-300'
                            )}
                          >
                            {severity === level && (
                              <div
                                className={cn(
                                  'w-2 h-2 rounded-full',
                                  level === 'urgent' && 'bg-red-500',
                                  level === 'high' && 'bg-orange-500',
                                  level === 'medium' && 'bg-blue-500',
                                  level === 'low' && 'bg-slate-500'
                                )}
                              />
                            )}
                          </div>
                          <span
                            className={cn(
                              'text-sm font-semibold',
                              severity === level
                                ? level === 'urgent'
                                  ? 'text-red-700'
                                  : level === 'high'
                                  ? 'text-orange-700'
                                  : level === 'medium'
                                  ? 'text-blue-700'
                                  : 'text-slate-700'
                                : 'text-slate-600'
                            )}
                          >
                            {severityMap[level].label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                      问题描述
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <textarea
                      rows={5}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="请详细描述您遇到的问题或建议，包括：复现步骤、预期结果、实际结果等信息，以便我们更好地为您处理..."
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 placeholder:text-slate-400"
                    />
                    <div className="flex justify-end mt-1.5">
                      <span className={cn('text-xs', description.length > 480 ? 'text-red-500' : 'text-slate-400')}>
                        {description.length}/500
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                      截图上传
                      <span className="text-slate-400 font-normal text-xs ml-1.5">（支持多图，JPG/PNG格式）</span>
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {uploadedFiles.map((fileName) => (
                        <div
                          key={fileName}
                          className="relative w-24 h-24 rounded-xl border border-blue-200 bg-blue-50 flex flex-col items-center justify-center overflow-hidden"
                        >
                          <FileText className="w-8 h-8 text-blue-500 mb-1" />
                          <span className="text-[10px] text-blue-700 px-2 text-center truncate w-full">
                            {fileName}
                          </span>
                          <button
                            onClick={() => removeFile(fileName)}
                            className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      {uploadedFiles.length < 6 && (
                        <button
                          onClick={handleFileUpload}
                          className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-slate-500 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
                        >
                          <Upload className="w-6 h-6 mb-1" />
                          <span className="text-xs font-medium">上传图片</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      onClick={submitFeedback}
                      disabled={!description.trim()}
                      className={cn(
                        'px-8 py-3.5 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2',
                        description.trim()
                          ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30 hover:from-blue-600 hover:to-indigo-700 hover:shadow-xl'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      )}
                    >
                      <Plus className="w-5 h-5" />
                      提交反馈
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'progress' && (
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">反馈工单列表</h2>
                    <p className="text-sm text-slate-500 mt-0.5">查看您提交的所有问题反馈及其处理进度</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      共 {tickets.length} 条工单
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {tickets.map((ticket) => {
                    const isExpanded = expandedTicket === ticket.id;
                    const timelineNodes = [
                      {
                        title: '提交反馈',
                        desc: ticket.creator + ' 提交了问题反馈',
                        time: ticket.createTime,
                        status: 'done' as const,
                        icon: <Plus className="w-4 h-4" />,
                      },
                      {
                        title: '工单分配',
                        desc: ticket.assignee ? `已分配给 ${ticket.assignee}` : '等待分配处理人',
                        time: ticket.createTime,
                        status: (ticket.assignee ? 'done' : 'pending') as 'done' | 'pending' | 'current',
                        icon: <User className="w-4 h-4" />,
                      },
                      {
                        title: '问题处理',
                        desc: ticket.status === 'open' ? '等待开始处理' : ticket.messages.length > 0 ? '正在沟通处理中' : '处理中',
                        time: ticket.updateTime,
                        status: (ticket.status === 'processing' || ticket.status === 'pending'
                          ? 'current'
                          : ticket.status === 'resolved' || ticket.status === 'closed'
                          ? 'done'
                          : 'pending') as 'done' | 'pending' | 'current',
                        icon: <Zap className="w-4 h-4" />,
                      },
                      {
                        title: '问题解决',
                        desc: ticket.status === 'resolved' || ticket.status === 'closed' ? '问题已解决，工单关闭' : '待解决',
                        time: ticket.status === 'resolved' || ticket.status === 'closed' ? ticket.updateTime : ticket.createTime,
                        status: (ticket.status === 'resolved' || ticket.status === 'closed' ? 'done' : 'pending') as 'done' | 'pending' | 'current',
                        icon: <CheckCircle className="w-4 h-4" />,
                      },
                    ];

                    return (
                      <div
                        key={ticket.id}
                        className={cn(
                          'border rounded-2xl overflow-hidden transition-all duration-300',
                          isExpanded ? 'border-blue-300 shadow-lg shadow-blue-500/5' : 'border-slate-200 hover:border-slate-300'
                        )}
                      >
                        <button
                          onClick={() => setExpandedTicket(isExpanded ? null : ticket.id)}
                          className="w-full p-5 flex items-center gap-5 text-left hover:bg-slate-50/60 transition-colors"
                        >
                          <div
                            className={cn(
                              'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                              ticket.status === 'resolved' || ticket.status === 'closed'
                                ? 'bg-green-50'
                                : ticket.status === 'processing'
                                ? 'bg-blue-50'
                                : ticket.status === 'open'
                                ? 'bg-slate-50'
                                : 'bg-yellow-50'
                            )}
                          >
                            {ticket.status === 'resolved' || ticket.status === 'closed' ? (
                              <CheckCircle className="w-6 h-6 text-green-600" />
                            ) : ticket.status === 'processing' ? (
                              <Zap className="w-6 h-6 text-blue-600" />
                            ) : ticket.status === 'open' ? (
                              <Clock className="w-6 h-6 text-slate-500" />
                            ) : (
                              <AlertCircle className="w-6 h-6 text-yellow-600" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                              <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                {ticket.id.toUpperCase()}
                              </span>
                              <span
                                className={cn(
                                  'inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border',
                                  severityMap[ticket.id === 'ticket_001' || ticket.id === 'ticket_003' ? 'high' : ticket.id === 'ticket_002' ? 'urgent' : 'medium'].className
                                )}
                              >
                                {severityMap[ticket.id === 'ticket_001' || ticket.id === 'ticket_003' ? 'high' : ticket.id === 'ticket_002' ? 'urgent' : 'medium'].label}优先级
                              </span>
                              <span
                                className={cn(
                                  'inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full',
                                  ticketStatusMap[ticket.status as TicketStatus].className
                                )}
                              >
                                {ticketStatusMap[ticket.status as TicketStatus].label}
                              </span>
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900 truncate">{ticket.title}</h3>
                            <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Zap className="w-3 h-3" />
                                {ticket.capabilityName}
                              </span>
                              <span className="flex items-center gap-1">
                                <User className="w-3 h-3" />
                                {ticket.creator}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDateTime(ticket.createTime)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4 flex-shrink-0">
                            <div className="text-right hidden sm:block">
                              <p className="text-xs text-slate-500">处理人</p>
                              <p className="text-sm font-medium text-slate-700">
                                {ticket.assignee || '待分配'}
                              </p>
                            </div>
                            <ChevronDown
                              className={cn(
                                'w-5 h-5 text-slate-400 transition-transform duration-300 flex-shrink-0',
                                isExpanded && 'rotate-180 text-blue-500'
                              )}
                            />
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-slate-100 bg-gradient-to-b from-slate-50/80 to-white px-5 py-6">
                            <h4 className="text-sm font-bold text-slate-800 mb-5 flex items-center gap-2">
                              <Clock className="w-4 h-4 text-blue-600" />
                              处理进度时间轴
                            </h4>

                            <div className="relative pl-2">
                              <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-500 via-blue-300 to-slate-200 rounded-full" />

                              <div className="space-y-5">
                                {timelineNodes.map((node, idx) => (
                                  <div key={idx} className="relative flex gap-4">
                                    <div
                                      className={cn(
                                        'relative z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 shadow-sm',
                                        node.status === 'done'
                                          ? 'bg-green-500 border-green-500 text-white'
                                          : node.status === 'current'
                                          ? 'bg-blue-500 border-blue-500 text-white animate-pulse'
                                          : 'bg-white border-slate-300 text-slate-400'
                                      )}
                                    >
                                      {node.icon}
                                    </div>
                                    <div className="flex-1 pt-0.5 pb-2">
                                      <div className="flex items-center gap-2.5 mb-1">
                                        <h5
                                          className={cn(
                                            'text-sm font-semibold',
                                            node.status === 'pending' ? 'text-slate-400' : 'text-slate-900'
                                          )}
                                        >
                                          {node.title}
                                        </h5>
                                        {node.status === 'current' && (
                                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-100 text-blue-700">
                                            进行中
                                          </span>
                                        )}
                                      </div>
                                      <p
                                        className={cn(
                                          'text-xs mb-1',
                                          node.status === 'pending' ? 'text-slate-400' : 'text-slate-600'
                                        )}
                                      >
                                        {node.desc}
                                      </p>
                                      <p className="text-xs text-slate-400 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {formatDateTime(node.time)}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {ticket.messages.length > 0 && (
                              <div className="mt-6 pt-5 border-t border-slate-200">
                                <h5 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">
                                  最新沟通记录
                                </h5>
                                <div className="space-y-2.5">
                                  {ticket.messages.slice(-2).map((msg) => (
                                    <div
                                      key={msg.id}
                                      className={cn(
                                        'p-3 rounded-xl text-xs',
                                        msg.senderRole === 'platform'
                                          ? 'bg-blue-50 border border-blue-100'
                                          : 'bg-white border border-slate-200'
                                      )}
                                    >
                                      <div className="flex items-center gap-2 mb-1.5">
                                        <span
                                          className={cn(
                                            'px-1.5 py-0.5 rounded text-[10px] font-semibold',
                                            msg.senderRole === 'platform'
                                              ? 'bg-blue-100 text-blue-700'
                                              : 'bg-slate-100 text-slate-600'
                                          )}
                                        >
                                          {msg.senderRole === 'platform' ? '平台客服' : '用户'}
                                        </span>
                                        <span className="font-medium text-slate-700">{msg.sender}</span>
                                        <span className="text-slate-400 ml-auto">{formatDateTime(msg.sendTime)}</span>
                                      </div>
                                      <p className="text-slate-700 leading-relaxed">{msg.content}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'satisfaction' && (
              <div className="max-w-3xl">
                <h2 className="text-lg font-bold text-slate-900 mb-6">满意度评价</h2>

                {submitSuccess ? (
                  <div className="py-16 flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/30 animate-bounce">
                      <CheckCircle className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">评价提交成功！</h3>
                    <p className="text-slate-500 text-center max-w-md">
                      感谢您的反馈，我们会持续改进服务质量。您的评价将帮助更多用户做出选择。
                    </p>
                  </div>
                ) : (
                  <div className="space-y-7">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                        关联工单
                        <span className="text-red-500 ml-1">*</span>
                      </label>
                      <div className="relative">
                        <button
                          onClick={() => setTicketDropdownOpen(!ticketDropdownOpen)}
                          disabled={resolvedTickets.length === 0}
                          className={cn(
                            'w-full flex items-center justify-between px-4 py-3 border rounded-xl bg-white transition-all duration-200',
                            resolvedTickets.length === 0
                              ? 'border-slate-200 opacity-60 cursor-not-allowed'
                              : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                              <FileText className="w-4 h-4 text-slate-600" />
                            </div>
                            {selectedTicketId ? (
                              <div className="text-left">
                                <span className="text-xs font-mono text-blue-600 block">
                                  {selectedTicketId.toUpperCase()}
                                </span>
                                <span className="text-sm font-medium text-slate-800">
                                  {tickets.find((t) => t.id === selectedTicketId)?.title}
                                </span>
                              </div>
                            ) : (
                              <span className="text-sm text-slate-500">
                                {resolvedTickets.length === 0
                                  ? '暂无可评价的工单（需已解决状态）'
                                  : '请选择要评价的工单...'}
                              </span>
                            )}
                          </div>
                          <ChevronDown className={cn('w-4 h-4 text-slate-500 transition-transform duration-200', ticketDropdownOpen && 'rotate-180')} />
                        </button>
                        {ticketDropdownOpen && resolvedTickets.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden max-h-72 overflow-y-auto">
                            {resolvedTickets.map((ticket) => (
                              <button
                                key={ticket.id}
                                onClick={() => {
                                  setSelectedTicketId(ticket.id);
                                  setTicketDropdownOpen(false);
                                }}
                                className={cn(
                                  'w-full px-4 py-3 text-left transition-colors duration-150',
                                  selectedTicketId === ticket.id
                                    ? 'bg-blue-50'
                                    : 'hover:bg-slate-50'
                                )}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="text-left min-w-0">
                                    <span className="text-xs font-mono text-blue-600 block mb-0.5">
                                      {ticket.id.toUpperCase()}
                                    </span>
                                    <span className="text-sm font-medium text-slate-800 truncate block">
                                      {ticket.title}
                                    </span>
                                    <span className="text-xs text-slate-500 mt-0.5 block">
                                      {formatDateTime(ticket.updateTime)} · {ticket.capabilityName}
                                    </span>
                                  </div>
                                  {selectedTicketId === ticket.id && (
                                    <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                  )}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-amber-50/60 via-yellow-50/40 to-orange-50/40 border border-amber-200 rounded-2xl p-6">
                      <h3 className="text-sm font-bold text-slate-800 mb-5 flex items-center gap-2">
                        <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                        服务评分
                        <span className="text-red-500">*</span>
                      </h3>

                      <div className="space-y-5">
                        {ratingDimensions.map((dim) => (
                          <div
                            key={dim.key}
                            className="flex items-center justify-between gap-4 py-2"
                          >
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{dim.label}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{dim.desc}</p>
                            </div>
                            <StarRating
                              value={ratingScores[dim.key]}
                              onChange={(v) => setScore(dim.key, v)}
                              size="lg"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">
                        快捷标签
                        <span className="text-slate-400 font-normal text-xs ml-1.5">（可多选）</span>
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {quickTags.map((tag) => (
                          <button
                            key={tag}
                            onClick={() => toggleTag(tag)}
                            className={cn(
                              'px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border-2',
                              selectedTags.includes(tag)
                                ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm shadow-blue-500/10'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                            )}
                          >
                            {selectedTags.includes(tag) && <CheckCircle className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" />}
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2.5">
                        文字评价
                      </label>
                      <textarea
                        rows={4}
                        value={ratingComment}
                        onChange={(e) => setRatingComment(e.target.value)}
                        placeholder="分享您的服务体验，您的建议将帮助我们不断改进..."
                        className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 placeholder:text-slate-400"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={submitRating}
                        disabled={!selectedTicketId || Object.values(ratingScores).some((v) => v === 0)}
                        className={cn(
                          'px-8 py-3.5 rounded-xl font-semibold transition-all duration-300 flex items-center gap-2',
                          selectedTicketId && !Object.values(ratingScores).some((v) => v === 0)
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/30 hover:from-amber-600 hover:to-orange-600 hover:shadow-xl'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        )}
                      >
                        <Star className="w-5 h-5" />
                        提交评价
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'records' && (
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">评价记录</h2>
                    <p className="text-sm text-slate-500 mt-0.5">查看您历史提交的所有服务评价及平台回复</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                    共 {ratings.length} 条评价
                  </span>
                </div>

                <div className="space-y-5">
                  {ratings.length === 0 ? (
                    <div className="py-16 text-center">
                      <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                        <Star className="w-10 h-10 text-slate-300" />
                      </div>
                      <p className="text-slate-500">暂无评价记录</p>
                      <p className="text-sm text-slate-400 mt-1">完成工单服务后可前往满意度评价提交反馈</p>
                    </div>
                  ) : (
                    ratings.map((rating) => {
                      const avgScore =
                        (rating.responseSpeed + rating.professionalism + rating.effectiveness + rating.overall) / 4;
                      const relatedTicket = tickets.find((t) => t.id === rating.ticketId);

                      return (
                        <div
                          key={rating.id}
                          className="border border-slate-200 rounded-2xl overflow-hidden hover:shadow-lg transition-shadow duration-300 bg-white"
                        >
                          <div className="p-6">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
                              <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center flex-shrink-0">
                                  <User className="w-6 h-6 text-amber-600" />
                                </div>
                                <div>
                                  <div className="flex flex-wrap items-center gap-2 mb-1">
                                    <span className="text-sm font-bold text-slate-900">匿名用户</span>
                                    <span className="text-xs text-slate-400 flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {formatDateTime(rating.createTime)}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-blue-50 text-blue-600">
                                      {rating.ticketId.toUpperCase()}
                                    </span>
                                    {relatedTicket && (
                                      <span className="text-xs text-slate-500">
                                        {relatedTicket.title}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col items-end">
                                <StarRating value={Math.round(avgScore)} size="md" readonly showValue />
                                <span className="text-xs text-slate-500 mt-1">综合评分</span>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 p-4 bg-gradient-to-r from-slate-50 to-amber-50/50 rounded-xl border border-slate-100">
                              {ratingDimensions.map((dim) => (
                                <div key={dim.key} className="text-center">
                                  <p className="text-xs text-slate-500 mb-1">{dim.label}</p>
                                  <div className="flex items-baseline justify-center gap-0.5">
                                    <span className="text-2xl font-bold text-amber-600">
                                      {rating[dim.key]}
                                    </span>
                                    <span className="text-sm text-slate-400">/5</span>
                                  </div>
                                  <div className="mt-1">
                                    <StarRating value={rating[dim.key]} size="sm" readonly />
                                  </div>
                                </div>
                              ))}
                            </div>

                            {rating.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-4">
                                {rating.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium border border-blue-100"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            {rating.comment && (
                              <div className="relative">
                                <div className="absolute left-0 top-0 text-4xl text-slate-200 leading-none -mt-1">
                                  "
                                </div>
                                <p className="text-sm text-slate-700 leading-relaxed pl-6 pr-2">
                                  {rating.comment}
                                </p>
                              </div>
                            )}
                          </div>

                          {rating.replyContent && (
                            <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-5">
                              <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0 shadow-sm">
                                  <User className="w-4 h-4 text-white" />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm font-bold text-blue-700">
                                      {rating.replier || '平台运营团队'}
                                    </span>
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">
                                      官方回复
                                    </span>
                                    <span className="text-xs text-slate-400 ml-auto flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {rating.replyTime ? formatDateTime(rating.replyTime) : formatDateTime(rating.createTime)}
                                    </span>
                                  </div>
                                  <div className="relative bg-white rounded-xl p-4 border border-slate-200">
                                    <div className="absolute -left-2 top-4 w-0 h-0 border-t-4 border-b-4 border-r-8 border-transparent border-r-white" />
                                    <p className="text-sm text-slate-700 leading-relaxed">
                                      {rating.replyContent}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
