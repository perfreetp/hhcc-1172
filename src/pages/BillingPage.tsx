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

type BillingTab = 'quota' | 'bills' | 'renew' | 'capabilities';

type StatusType = 'pending' | 'paid' | 'overdue' | 'void';
type CapabilityStatus = 'open' | 'applying' | 'activated' | 'expired';

const statusMap: Record<StatusType, { label: string; className: string }> = {
  pending: { label: '待支付', className: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  paid: { label: '已支付', className: 'bg-green-100 text-green-700 border-green-200' },
  overdue: { label: '已逾期', className: 'bg-red-100 text-red-700 border-red-200' },
  void: { label: '已作废', className: 'bg-gray-100 text-gray-700 border-gray-200' },
};

const capStatusMap: Record<CapabilityStatus, { label: string; className: string }> = {
  open: { label: '已开通', className: 'bg-blue-100 text-blue-700' },
  applying: { label: '申请中', className: 'bg-yellow-100 text-yellow-700' },
  activated: { label: '激活中', className: 'bg-green-100 text-green-700' },
  expired: { label: '已过期', className: 'bg-gray-100 text-gray-700' },
};

function formatNumber(num: number): string {
  return num.toLocaleString('zh-CN');
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, '0')}月${String(date.getDate()).padStart(2, '0')}日`;
}

function getProgressColor(usageRate: number): string {
  if (usageRate >= 90) return 'bg-red-500';
  if (usageRate >= 70) return 'bg-yellow-500';
  return 'bg-emerald-500';
}

function getProgressGradient(usageRate: number): string {
  if (usageRate >= 90) {
    return 'bg-gradient-to-r from-red-400 via-red-500 to-red-600';
  }
  if (usageRate >= 70) {
    return 'bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500';
  }
  return 'bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500';
}

export default function BillingPage() {
  const { quotas, billings, capabilities } = useAppStore();
  const [activeTab, setActiveTab] = useState<BillingTab>('quota');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('2026-06');
  const [periodDropdownOpen, setPeriodDropdownOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string>('pro');
  const [capSwitchStates, setCapSwitchStates] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    capabilities.forEach((cap) => {
      initial[cap.id] = cap.status === 'activated' || cap.status === 'open';
    });
    return initial;
  });

  const tabs: { key: BillingTab; label: string; icon: React.ReactNode }[] = [
    { key: 'quota', label: '配额概览', icon: <TrendingUp className="w-4 h-4" /> },
    { key: 'bills', label: '账单明细', icon: <FileText className="w-4 h-4" /> },
    { key: 'renew', label: '续费管理', icon: <CreditCard className="w-4 h-4" /> },
    { key: 'capabilities', label: '能力管理', icon: <Zap className="w-4 h-4" /> },
  ];

  const periods = ['2026-06', '2026-05', '2026-04', '2026-03'];

  const filteredBillings = billings.filter((b) => b.period === selectedPeriod);
  const totalCalls = filteredBillings.reduce((sum, b) => sum + b.callCount, 0);
  const totalAmount = filteredBillings.reduce((sum, b) => sum + b.amount, 0);

  const activatedCaps = capabilities.filter((cap) => cap.status === 'activated' || cap.status === 'open');

  const toggleCapSwitch = (capId: string) => {
    setCapSwitchStates((prev) => ({
      ...prev,
      [capId]: !prev[capId],
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Receipt className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">账单中心</h1>
              <p className="text-sm text-slate-500">管理您的配额、账单和续费服务</p>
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
            {activeTab === 'quota' && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {quotas.map((quota) => {
                    const usageRate = Math.min((quota.usedQuota / quota.totalQuota) * 100, 100);
                    const remaining = quota.totalQuota - quota.usedQuota;
                    const isWarning = usageRate > 90;

                    return (
                      <div
                        key={quota.capabilityId}
                        className={cn(
                          'rounded-xl border p-5 transition-all duration-300 hover:shadow-md',
                          isWarning
                            ? 'border-red-200 bg-gradient-to-br from-red-50/50 to-white'
                            : 'border-slate-200 bg-white'
                        )}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                              <Zap className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-slate-900">{quota.capabilityName}</h3>
                              <p className="text-xs text-slate-500 mt-0.5">配额周期：本月</p>
                            </div>
                          </div>
                          {isWarning && (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-100 border border-red-200">
                              <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                              <span className="text-xs font-medium text-red-700">配额告急</span>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-xs text-slate-500 mb-1">总配额</p>
                            <p className="text-lg font-bold text-slate-900">{formatNumber(quota.totalQuota)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">已用量</p>
                            <p className="text-lg font-bold text-blue-600">{formatNumber(quota.usedQuota)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 mb-1">剩余量</p>
                            <p
                              className={cn(
                                'text-lg font-bold',
                                remaining < quota.totalQuota * 0.1 ? 'text-red-600' : 'text-emerald-600'
                              )}
                            >
                              {formatNumber(remaining)}
                            </p>
                          </div>
                        </div>

                        <div className="mb-5">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-medium text-slate-600">使用率</span>
                            <span
                              className={cn(
                                'text-xs font-bold',
                                usageRate >= 90 ? 'text-red-600' : usageRate >= 70 ? 'text-yellow-600' : 'text-emerald-600'
                              )}
                            >
                              {usageRate.toFixed(1)}%
                            </span>
                          </div>
                          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={cn('h-full rounded-full transition-all duration-500', getProgressGradient(usageRate))}
                              style={{ width: `${usageRate}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex gap-2.5">
                          <button className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5">
                            <CreditCard className="w-4 h-4" />
                            立即续费
                          </button>
                          <button className="px-4 py-2.5 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all duration-200">
                            调整配额
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'bills' && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div className="relative">
                    <button
                      onClick={() => setPeriodDropdownOpen(!periodDropdownOpen)}
                      className="flex items-center gap-2.5 px-4 py-2.5 border border-slate-200 rounded-lg bg-white hover:border-slate-300 hover:bg-slate-50 transition-all duration-200 min-w-[160px]"
                    >
                      <Clock className="w-4 h-4 text-slate-500" />
                      <span className="text-sm font-medium text-slate-700">
                        {selectedPeriod.replace('-', '年')}月
                      </span>
                      <ChevronDown className={cn('w-4 h-4 text-slate-500 transition-transform duration-200', periodDropdownOpen && 'rotate-180')} />
                    </button>
                    {periodDropdownOpen && (
                      <div className="absolute top-full left-0 mt-1.5 w-44 bg-white border border-slate-200 rounded-xl shadow-lg z-10 overflow-hidden">
                        {periods.map((period) => (
                          <button
                            key={period}
                            onClick={() => {
                              setSelectedPeriod(period);
                              setPeriodDropdownOpen(false);
                            }}
                            className={cn(
                              'w-full px-4 py-2.5 text-left text-sm transition-colors duration-150',
                              selectedPeriod === period
                                ? 'bg-blue-50 text-blue-600 font-medium'
                                : 'text-slate-700 hover:bg-slate-50'
                            )}
                          >
                            {period.replace('-', '年')}月
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-medium rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-md shadow-emerald-500/20">
                    <Download className="w-4 h-4" />
                    导出账单
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">账期</th>
                          <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">能力名称</th>
                          <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">调用次数</th>
                          <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">单价(元/千次)</th>
                          <th className="px-5 py-3.5 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">金额(元)</th>
                          <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">状态</th>
                          <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredBillings.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="px-5 py-16 text-center">
                              <div className="flex flex-col items-center gap-3">
                                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                                  <FileText className="w-8 h-8 text-slate-400" />
                                </div>
                                <p className="text-slate-500">当前账期暂无账单记录</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredBillings.map((bill) => (
                            <tr key={bill.id} className="hover:bg-slate-50/60 transition-colors">
                              <td className="px-5 py-4 text-sm text-slate-700">
                                {bill.period.replace('-', '年')}月
                              </td>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                                    <Zap className="w-4 h-4 text-blue-600" />
                                  </div>
                                  <span className="text-sm font-medium text-slate-900">{bill.capabilityName}</span>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-sm text-right font-mono text-slate-700">
                                {formatNumber(bill.callCount)}
                              </td>
                              <td className="px-5 py-4 text-sm text-right font-mono text-slate-600">
                                {(bill.unitPrice * 1000).toFixed(2)}
                              </td>
                              <td className="px-5 py-4 text-sm text-right font-mono font-bold text-red-600">
                                ¥{bill.amount.toFixed(2)}
                              </td>
                              <td className="px-5 py-4 text-center">
                                <span
                                  className={cn(
                                    'inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border',
                                    statusMap[bill.status as StatusType].className
                                  )}
                                >
                                  {bill.status === 'paid' && <CheckCircle className="w-3 h-3 mr-1" />}
                                  {bill.status === 'overdue' && <XCircle className="w-3 h-3 mr-1" />}
                                  {bill.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                                  {statusMap[bill.status as StatusType].label}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {bill.status === 'pending' && (
                                    <button className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-medium rounded-md hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-sm shadow-blue-500/20 flex items-center gap-1">
                                      <CreditCard className="w-3 h-3" />
                                      去支付
                                    </button>
                                  )}
                                  {bill.status === 'paid' && (
                                    <button className="px-3 py-1.5 border border-slate-200 text-slate-700 text-xs font-medium rounded-md hover:bg-slate-50 transition-colors duration-200 flex items-center gap-1">
                                      <FileText className="w-3 h-3" />
                                      查看发票
                                    </button>
                                  )}
                                  {bill.status === 'overdue' && (
                                    <button className="px-3 py-1.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-medium rounded-md hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-sm shadow-red-500/20 flex items-center gap-1">
                                      <AlertCircle className="w-3 h-3" />
                                      去支付
                                    </button>
                                  )}
                                  {bill.status === 'void' && (
                                    <span className="text-xs text-slate-400">--</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                      {filteredBillings.length > 0 && (
                        <tfoot className="bg-slate-50 border-t border-slate-200">
                          <tr>
                            <td colSpan={2} className="px-5 py-4 text-sm font-semibold text-slate-700">
                              合计
                            </td>
                            <td className="px-5 py-4 text-sm text-right font-mono font-bold text-blue-600">
                              {formatNumber(totalCalls)}
                            </td>
                            <td className="px-5 py-4"></td>
                            <td className="px-5 py-4 text-sm text-right font-mono font-bold text-red-600 text-lg">
                              ¥{totalAmount.toFixed(2)}
                            </td>
                            <td colSpan={2}></td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'renew' && (
              <div>
                <div className="mb-8">
                  <h2 className="text-lg font-bold text-slate-900 mb-2">选择续费套餐</h2>
                  <p className="text-sm text-slate-500 mb-5">根据您的业务规模选择合适的套餐，享受更多优惠</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {[
                      {
                        key: 'basic',
                        name: '基础版',
                        quota: '100万次',
                        price: 999,
                        desc: '适合小型应用',
                        features: ['标准API调用', '基础技术支持', '99.9%可用性', '月度报表'],
                        recommended: false,
                        highlight: false,
                      },
                      {
                        key: 'pro',
                        name: '专业版',
                        quota: '500万次',
                        price: 3999,
                        desc: '适合中型应用',
                        features: ['高级API调用', '专属技术支持', '99.95%可用性', '实时监控告警', '数据导出'],
                        recommended: true,
                        highlight: true,
                      },
                      {
                        key: 'enterprise',
                        name: '企业版',
                        quota: '2000万次',
                        price: 12999,
                        desc: '适合大型应用',
                        features: ['全量API调用', '1v1专属客服', '99.99%可用性', '定制化支持', 'SLA协议', '私有化部署'],
                        recommended: false,
                        highlight: false,
                      },
                    ].map((plan) => (
                      <div
                        key={plan.key}
                        onClick={() => setSelectedPlan(plan.key)}
                        className={cn(
                          'relative rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden',
                          plan.highlight
                            ? 'border-2 border-blue-500 bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/30 shadow-xl shadow-blue-500/10 scale-[1.02] z-10'
                            : 'border border-slate-200 bg-white hover:border-blue-200 hover:shadow-lg',
                          selectedPlan === plan.key && !plan.highlight && 'border-blue-400 ring-2 ring-blue-100'
                        )}
                      >
                        {plan.recommended && (
                          <div className="absolute top-0 right-0">
                            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold px-4 py-1.5 rounded-bl-xl flex items-center gap-1 shadow-md">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              热门推荐
                            </div>
                          </div>
                        )}

                        <div className="p-6">
                          <div className="mb-5">
                            <h3 className="text-xl font-bold text-slate-900 mb-1">{plan.name}</h3>
                            <p className="text-sm text-slate-500">{plan.desc}</p>
                          </div>

                          <div className="mb-5 pb-5 border-b border-slate-100">
                            <div className="flex items-baseline gap-1 mb-1">
                              <span className="text-sm text-slate-500">¥</span>
                              <span className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                {plan.price}
                              </span>
                              <span className="text-sm text-slate-500">/月</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-blue-600 font-medium">
                              <Zap className="w-4 h-4" />
                              {plan.quota}/月
                            </div>
                          </div>

                          <ul className="space-y-2.5 mb-6">
                            {plan.features.map((feature, idx) => (
                              <li key={idx} className="flex items-start gap-2.5">
                                <div className="mt-0.5 w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                                </div>
                                <span className="text-sm text-slate-700">{feature}</span>
                              </li>
                            ))}
                          </ul>

                          <div
                            className={cn(
                              'h-10 rounded-xl flex items-center justify-center text-sm font-semibold transition-all duration-200',
                              selectedPlan === plan.key
                                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/30'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            )}
                          >
                            {selectedPlan === plan.key ? '✓ 已选择' : '选择套餐'}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 mb-6">
                  <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    发票信息
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">发票抬头</label>
                      <input
                        type="text"
                        placeholder="请输入发票抬头"
                        defaultValue="深圳智联科技有限公司"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">税号</label>
                      <input
                        type="text"
                        placeholder="请输入纳税人识别号"
                        defaultValue="91440300MA5D8K2X1Y"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">收票邮箱</label>
                      <input
                        type="email"
                        placeholder="请输入收票邮箱地址"
                        defaultValue="finance@zhilian-tech.com"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-r from-slate-50 to-blue-50 border border-blue-100 rounded-2xl p-5">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm text-slate-600">当前选择套餐</p>
                      <p className="text-lg font-bold text-slate-900 mt-0.5">
                        {selectedPlan === 'basic' ? '基础版' : selectedPlan === 'pro' ? '专业版' : '企业版'}
                        <span className="ml-2 text-blue-600">
                          ¥{selectedPlan === 'basic' ? 999 : selectedPlan === 'pro' ? 3999 : 12999}/月
                        </span>
                      </p>
                    </div>
                  </div>
                  <button className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    立即续费
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'capabilities' && (
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">已开通能力</h2>
                    <p className="text-sm text-slate-500 mt-0.5">管理您已开通的平台能力，调整配额和状态</p>
                  </div>
                  <button className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-md shadow-blue-500/20">
                    <Plus className="w-4 h-4" />
                    申请新能力
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">能力名称</th>
                          <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">开通时间</th>
                          <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">当前配额</th>
                          <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">到期时间</th>
                          <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">状态</th>
                          <th className="px-5 py-3.5 text-center text-xs font-semibold text-slate-600 uppercase tracking-wider">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {activatedCaps.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-5 py-16 text-center">
                              <div className="flex flex-col items-center gap-3">
                                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                                  <Zap className="w-8 h-8 text-slate-400" />
                                </div>
                                <p className="text-slate-500">暂无已开通能力</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          activatedCaps.map((cap, index) => {
                            const quota = quotas.find((q) => q.capabilityId === cap.id);
                            const totalQuota = quota?.totalQuota || 0;
                            const usedQuota = quota?.usedQuota || 0;
                            const usageRate = totalQuota > 0 ? (usedQuota / totalQuota) * 100 : 0;
                            const isEnabled = capSwitchStates[cap.id] ?? true;

                            const openDates = [
                              '2026-03-15T00:00:00Z',
                              '2026-04-20T00:00:00Z',
                              '2026-02-10T00:00:00Z',
                              '2026-05-05T00:00:00Z',
                            ];
                            const expireDates = [
                              '2027-03-15T00:00:00Z',
                              '2027-04-20T00:00:00Z',
                              '2027-02-10T00:00:00Z',
                              '2027-05-05T00:00:00Z',
                            ];

                            return (
                              <tr key={cap.id} className="hover:bg-slate-50/60 transition-colors">
                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center text-xl">
                                      {cap.icon}
                                    </div>
                                    <div>
                                      <p className="text-sm font-semibold text-slate-900">{cap.name}</p>
                                      <p className="text-xs text-slate-500 mt-0.5">{cap.description}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-4 text-sm text-slate-600">
                                  {formatDate(openDates[index % openDates.length])}
                                </td>
                                <td className="px-5 py-4">
                                  <div>
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs font-medium text-slate-700">
                                        {formatNumber(usedQuota)} / {formatNumber(totalQuota)}
                                      </span>
                                      <span
                                        className={cn(
                                          'text-xs font-bold',
                                          usageRate >= 90 ? 'text-red-600' : usageRate >= 70 ? 'text-yellow-600' : 'text-emerald-600'
                                        )}
                                      >
                                        {usageRate.toFixed(1)}%
                                      </span>
                                    </div>
                                    <div className="w-40 h-2 bg-slate-100 rounded-full overflow-hidden">
                                      <div
                                        className={cn('h-full rounded-full transition-all duration-500', getProgressColor(usageRate))}
                                        style={{ width: `${Math.min(usageRate, 100)}%` }}
                                      />
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-4 text-sm text-slate-600">
                                  {formatDate(expireDates[index % expireDates.length])}
                                </td>
                                <td className="px-5 py-4">
                                  <div className="flex items-center justify-center">
                                    <button
                                      onClick={() => toggleCapSwitch(cap.id)}
                                      className={cn(
                                        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                                        isEnabled ? 'bg-gradient-to-r from-blue-500 to-blue-600' : 'bg-slate-300'
                                      )}
                                    >
                                      <span
                                        className={cn(
                                          'inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-300',
                                          isEnabled ? 'translate-x-5' : 'translate-x-0.5'
                                        )}
                                      />
                                    </button>
                                    <span className={cn('ml-3 text-xs font-medium', isEnabled ? 'text-emerald-600' : 'text-slate-500')}>
                                      {isEnabled ? '启用' : '停用'}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-5 py-4">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-medium rounded-md hover:bg-blue-100 transition-colors duration-200 flex items-center gap-1">
                                      <CreditCard className="w-3 h-3" />
                                      续费
                                    </button>
                                    <button className="px-3 py-1.5 bg-amber-50 text-amber-600 text-xs font-medium rounded-md hover:bg-amber-100 transition-colors duration-200 flex items-center gap-1">
                                      <TrendingUp className="w-3 h-3" />
                                      调整配额
                                    </button>
                                    <button
                                      onClick={() => toggleCapSwitch(cap.id)}
                                      className={cn(
                                        'px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-200 flex items-center gap-1',
                                        isEnabled
                                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                          : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                      )}
                                    >
                                      {isEnabled ? (
                                        <>
                                          <XCircle className="w-3 h-3" />
                                          停用
                                        </>
                                      ) : (
                                        <>
                                          <CheckCircle className="w-3 h-3" />
                                          启用
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
