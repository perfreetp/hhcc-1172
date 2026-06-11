import { useState, useMemo, useRef, useEffect, KeyboardEvent, ChangeEvent } from 'react';
import {
  Search,
  Plus,
  User,
  Clock,
  MessageSquare,
  Paperclip,
  Send,
  ChevronRight,
  X,
  Download,
  Check,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { AccessTicket, FileItem, TicketMessage } from '@/types';

type StatusKey = 'all' | 'open' | 'processing' | 'pending' | 'resolved';

const statusTabs: { key: StatusKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'open', label: '待处理' },
  { key: 'processing', label: '处理中' },
  { key: 'pending', label: '待补充' },
  { key: 'resolved', label: '已解决' },
];

const ticketStatusConfig: Record<AccessTicket['status'], { label: string; className: string; dotColor: string }> = {
  open: { label: '待处理', className: 'bg-orange-50 text-orange-600 border border-orange-200', dotColor: 'bg-orange-500' },
  processing: { label: '处理中', className: 'bg-blue-50 text-blue-600 border border-blue-200', dotColor: 'bg-blue-500' },
  pending: { label: '待补充', className: 'bg-yellow-50 text-yellow-600 border border-yellow-200', dotColor: 'bg-yellow-500' },
  resolved: { label: '已解决', className: 'bg-green-50 text-green-600 border border-green-200', dotColor: 'bg-green-500' },
  closed: { label: '已关闭', className: 'bg-gray-50 text-gray-500 border border-gray-200', dotColor: 'bg-gray-400' },
};

const avatarColors = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500',
];

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatShortDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatFileSize(size: number): string {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarColors[Math.abs(hash) % avatarColors.length];
}

function getInitial(name: string): string {
  return name.charAt(0).toUpperCase();
}

function formatTimeOnly(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function TicketsPage() {
  const tickets = useAppStore((state) => state.tickets);
  const capabilities = useAppStore((state) => state.capabilities);
  const createTicket = useAppStore((state) => state.createTicket);
  const addTicketMessage = useAppStore((state) => state.addTicketMessage);
  const setActiveTicket = useAppStore((state) => state.setActiveTicket);

  const [activeStatus, setActiveStatus] = useState<StatusKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<AccessTicket | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showNewModal, setShowNewModal] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [newTicket, setNewTicket] = useState({
    capabilityId: '',
    capabilityName: '',
    title: '',
    requirement: '',
    attachments: [] as FileItem[],
  });

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchStatus = activeStatus === 'all' || ticket.status === activeStatus;
      const matchSearch =
        !searchQuery ||
        ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.capabilityName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [tickets, activeStatus, searchQuery]);

  useEffect(() => {
    if (drawerOpen && selectedTicket) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [drawerOpen, selectedTicket, selectedTicket?.messages.length]);

  const handleViewTicket = (ticket: AccessTicket) => {
    setSelectedTicket(ticket);
    setDrawerOpen(true);
    setActiveTicket(ticket);
    setMessageInput('');
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => {
      setSelectedTicket(null);
      setActiveTicket(null);
    }, 300);
  };

  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedTicket) return;
    addTicketMessage(selectedTicket.id, {
      sender: '我',
      senderRole: 'partner',
      content: messageInput.trim(),
      attachments: [],
    });
    setMessageInput('');
  };

  const handleMessageKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles: FileItem[] = Array.from(files).map((file, idx) => ({
      id: `new-file-${Date.now()}-${idx}`,
      name: file.name,
      url: '',
      size: file.size,
      type: file.type,
    }));
    setNewTicket((prev) => ({
      ...prev,
      attachments: [...prev.attachments, ...newFiles],
    }));
    e.target.value = '';
  };

  const handleRemoveAttachment = (fileId: string) => {
    setNewTicket((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((f) => f.id !== fileId),
    }));
  };

  const handleCapabilitySelect = (capId: string) => {
    const cap = capabilities.find((c) => c.id === capId);
    setNewTicket((prev) => ({
      ...prev,
      capabilityId: capId,
      capabilityName: cap?.name || '',
    }));
  };

  const handleSubmitNewTicket = () => {
    if (!newTicket.capabilityId || !newTicket.title.trim() || !newTicket.requirement.trim()) {
      return;
    }
    createTicket({
      capabilityId: newTicket.capabilityId,
      capabilityName: newTicket.capabilityName,
      title: newTicket.title.trim(),
      requirement: newTicket.requirement.trim(),
      attachments: newTicket.attachments,
      creator: '我',
    });
    setShowNewModal(false);
    setNewTicket({
      capabilityId: '',
      capabilityName: '',
      title: '',
      requirement: '',
      attachments: [],
    });
  };

  const renderMessage = (msg: TicketMessage) => {
    const isPartner = msg.senderRole === 'partner';
    return (
      <div
        key={msg.id}
        className={cn('flex gap-3 mb-4', isPartner ? 'flex-row-reverse' : 'flex-row')}
      >
        <div className="flex-shrink-0">
          <div
            className={cn(
              'w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold',
              getAvatarColor(msg.sender)
            )}
          >
            {getInitial(msg.sender)}
          </div>
        </div>
        <div className={cn('max-w-[70%]', isPartner ? 'items-end' : 'items-start')}>
          <div className={cn('flex items-center gap-2 mb-1 text-xs text-gray-400', isPartner ? 'flex-row-reverse' : 'flex-row')}>
            <span className="font-medium text-gray-600">{msg.sender}</span>
            <span>{formatTimeOnly(msg.sendTime)}</span>
            {!msg.isRead && isPartner && (
              <span className="flex items-center gap-1 text-blue-500">
                <Check size={12} />
                <Check size={12} className="-ml-2" />
              </span>
            )}
          </div>
          <div
            className={cn(
              'px-4 py-3 rounded-2xl text-sm leading-relaxed',
              isPartner
                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-tr-sm shadow-lg shadow-blue-500/20'
                : 'bg-gray-100 text-gray-800 rounded-tl-sm'
            )}
          >
            {msg.content}
          </div>
          {msg.attachments && msg.attachments.length > 0 && (
            <div className={cn('mt-2 space-y-1.5', isPartner ? 'flex flex-col items-end' : 'flex flex-col items-start')}>
              {msg.attachments.map((att) => (
                <a
                  key={att.id}
                  href={att.url || '#'}
                  className={cn(
                    'flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-colors',
                    isPartner
                      ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
                  )}
                >
                  <Paperclip size={14} />
                  <span className="max-w-[200px] truncate">{att.name}</span>
                  <span className="text-gray-400">{formatFileSize(att.size)}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                <MessageSquare size={20} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">接入工单</h1>
                <p className="text-sm text-gray-500 mt-0.5">管理您的接入问题工单，跟踪处理进度</p>
              </div>
            </div>
            <button
              onClick={() => setShowNewModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white text-sm font-medium rounded-xl hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 transition-all"
            >
              <Plus size={18} />
              新建工单
            </button>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="搜索工单编号、标题或关联能力..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="flex items-end gap-6 relative">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveStatus(tab.key)}
                className={cn(
                  'pb-2 text-sm font-medium transition-colors relative z-10',
                  activeStatus === tab.key ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {tab.label}
                {activeStatus === tab.key && (
                  <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs bg-blue-100 text-blue-600 font-medium">
                    {tab.key === 'all'
                      ? tickets.length
                      : tickets.filter((t) => t.status === tab.key).length}
                  </span>
                )}
              </button>
            ))}
            <div
              className="absolute bottom-0 h-0.5 bg-blue-600 rounded-full transition-all duration-300 ease-out -z-0"
              style={{
                width: statusTabs.find((c) => c.key === activeStatus)
                  ? `${statusTabs.findIndex((c) => c.key === activeStatus) * 72 + 48}px`
                  : '48px',
                transform: `translateX(${statusTabs.findIndex((c) => c.key === activeStatus) * 72}px)`,
                marginLeft: '12px',
              }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          {filteredTickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <Search className="text-gray-400" size={28} />
              </div>
              <p className="text-gray-500 text-sm">暂无匹配的工单</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-gray-600 border-b border-gray-200">
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">工单编号</th>
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">关联能力</th>
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">工单标题</th>
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">状态</th>
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">对接人</th>
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">创建时间</th>
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">更新时间</th>
                  <th className="text-left font-medium text-xs uppercase tracking-wider px-5 py-4">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTickets.map((ticket, idx) => (
                  <tr
                    key={ticket.id}
                    className={cn(
                      'transition-colors cursor-pointer hover:bg-blue-50/40',
                      idx % 2 === 1 ? 'bg-gray-50/40' : 'bg-white'
                    )}
                    onClick={() => handleViewTicket(ticket)}
                  >
                    <td className="px-5 py-4">
                      <span className="text-sm font-mono font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                        {ticket.id}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg">
                        {ticket.capabilityName}
                      </span>
                    </td>
                    <td className="px-5 py-4 max-w-xs">
                      <p className="text-sm text-gray-900 font-medium truncate">{ticket.title}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                          ticketStatusConfig[ticket.status].className
                        )}
                      >
                        <span className={cn('w-1.5 h-1.5 rounded-full', ticketStatusConfig[ticket.status].dotColor)} />
                        {ticketStatusConfig[ticket.status].label}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {ticket.assignee ? (
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              'w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold',
                              getAvatarColor(ticket.assignee)
                            )}
                          >
                            {getInitial(ticket.assignee)}
                          </div>
                          <span className="text-sm text-gray-700">{ticket.assignee}</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-400 text-sm">
                          <User size={14} />
                          <span>待分配</span>
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Clock size={12} />
                        <span>{formatShortDate(ticket.createTime)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Clock size={12} />
                        <span>{formatShortDate(ticket.updateTime)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewTicket(ticket);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                      >
                        <Eye size={14} />
                        查看详情
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div
        className={cn(
          'fixed inset-0 z-40 transition-opacity duration-300',
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
      >
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={handleCloseDrawer}
        />
      </div>

      <div
        className={cn(
          'fixed top-0 right-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 transition-transform duration-300 ease-out flex flex-col',
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {selectedTicket && (
          <>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-lg font-bold text-gray-900 truncate">{selectedTicket.title}</h2>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0',
                      ticketStatusConfig[selectedTicket.status].className
                    )}
                  >
                    <span className={cn('w-1.5 h-1.5 rounded-full', ticketStatusConfig[selectedTicket.status].dotColor)} />
                    {ticketStatusConfig[selectedTicket.status].label}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="font-mono">{selectedTicket.id}</span>
                  <span>关联能力：{selectedTicket.capabilityName}</span>
                </div>
              </div>
              <button
                onClick={handleCloseDrawer}
                className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors ml-4 flex-shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="px-6 py-6 space-y-6">
                <section>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">需求描述</h3>
                  <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-4 whitespace-pre-wrap">
                    {selectedTicket.requirement}
                  </p>
                </section>

                {selectedTicket.attachments && selectedTicket.attachments.length > 0 && (
                  <section>
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">附件列表</h3>
                    <div className="space-y-2">
                      {selectedTicket.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                              <Paperclip size={18} className="text-blue-600" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{att.name}</p>
                              <p className="text-xs text-gray-400 mt-0.5">{formatFileSize(att.size)}</p>
                            </div>
                          </div>
                          <button className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex-shrink-0 ml-3">
                            <Download size={14} />
                            下载
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <section>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">消息沟通</h3>
                  <div className="bg-gray-50/50 rounded-xl p-4">
                    {selectedTicket.messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 flex items-center justify-center mb-3 shadow-sm">
                          <MessageSquare className="text-gray-300" size={24} />
                        </div>
                        <p className="text-sm text-gray-400">暂无消息，开始沟通吧</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {selectedTicket.messages.map(renderMessage)}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-white">
              <div className="flex items-end gap-3">
                <div className="flex-1 relative">
                  <textarea
                    rows={2}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={handleMessageKeyDown}
                    placeholder="输入消息，Enter 发送，Ctrl+Enter 换行..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all resize-none"
                    style={{ maxHeight: '120px' }}
                  />
                </div>
                <button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className={cn(
                    'w-11 h-11 rounded-xl flex items-center justify-center transition-all flex-shrink-0',
                    messageInput.trim()
                      ? 'bg-gradient-to-br from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/30'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  )}
                >
                  <Send size={18} />
                </button>
              </div>
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-gray-400">Enter 发送 · Ctrl+Enter 换行</p>
                <button className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded transition-colors">
                  <Paperclip size={14} />
                  添加附件
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <div
        className={cn(
          'fixed inset-0 z-50 transition-opacity duration-300 flex items-center justify-center p-4',
          showNewModal ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setShowNewModal(false)}
        />
        <div
          className={cn(
            'relative bg-white rounded-2xl shadow-2xl w-full max-w-lg transition-all duration-300',
            showNewModal ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
          )}
        >
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white">
                <Plus size={18} />
              </div>
              <h2 className="text-lg font-bold text-gray-900">新建工单</h2>
            </div>
            <button
              onClick={() => setShowNewModal(false)}
              className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="px-6 py-5 space-y-5 max-h-[60vh] overflow-y-auto">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                关联能力 <span className="text-red-500">*</span>
              </label>
              <select
                value={newTicket.capabilityId}
                onChange={(e) => handleCapabilitySelect(e.target.value)}
                className={cn(
                  'w-full px-4 py-2.5 rounded-xl text-sm border transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/30',
                  newTicket.capabilityId
                    ? 'bg-white border-gray-200 text-gray-900 focus:border-blue-500'
                    : 'bg-gray-50 border-gray-200 text-gray-400'
                )}
              >
                <option value="">请选择关联的能力</option>
                {capabilities.map((cap) => (
                  <option key={cap.id} value={cap.id}>
                    {cap.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                工单标题 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newTicket.title}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="请简要描述您的问题"
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                需求描述 <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={5}
                value={newTicket.requirement}
                onChange={(e) => setNewTicket((prev) => ({ ...prev, requirement: e.target.value }))}
                placeholder="请详细描述您的需求、遇到的问题或需要协助的内容..."
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">附件上传</label>
              <div className="space-y-2">
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all">
                  <Paperclip size={22} className="text-gray-400 mb-1" />
                  <span className="text-xs text-gray-500">点击选择文件或拖拽上传</span>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {newTicket.attachments.length > 0 && (
                  <div className="space-y-2 mt-2">
                    {newTicket.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg border border-gray-100"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Paperclip size={14} className="text-gray-400 flex-shrink-0" />
                          <span className="text-xs text-gray-700 truncate max-w-[240px]">{att.name}</span>
                          <span className="text-xs text-gray-400 flex-shrink-0">{formatFileSize(att.size)}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveAttachment(att.id)}
                          className="text-gray-400 hover:text-red-500 transition-colors flex-shrink-0 ml-2"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
            <button
              onClick={() => setShowNewModal(false)}
              className="px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSubmitNewTicket}
              disabled={!newTicket.capabilityId || !newTicket.title.trim() || !newTicket.requirement.trim()}
              className={cn(
                'px-5 py-2.5 text-sm font-semibold rounded-xl transition-all flex items-center gap-2',
                newTicket.capabilityId && newTicket.title.trim() && newTicket.requirement.trim()
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/30'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              )}
            >
              <Check size={16} />
              提交工单
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
