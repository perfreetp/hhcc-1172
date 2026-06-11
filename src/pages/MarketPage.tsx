import { useState, useMemo } from 'react';
import {
  Search,
  ChevronRight,
  X,
  Check,
  AlertCircle,
  Store,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import type { OpenCapability } from '@/types';

type CategoryKey = 'all' | 'account' | 'audit' | 'message' | 'data';

const categories: { key: CategoryKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'account', label: '账号能力' },
  { key: 'audit', label: '内容审核' },
  { key: 'message', label: '消息推送' },
  { key: 'data', label: '数据查询' },
];

const iconBgColors: Record<string, string> = {
  account: 'bg-blue-100 text-blue-600',
  audit: 'bg-purple-100 text-purple-600',
  message: 'bg-green-100 text-green-600',
  data: 'bg-orange-100 text-orange-600',
};

const statusConfig: Record<OpenCapability['status'], { label: string; className: string }> = {
  open: { label: '可申请', className: 'bg-blue-50 text-blue-600 border border-blue-200' },
  applying: { label: '审核中', className: 'bg-yellow-50 text-yellow-600 border border-yellow-200' },
  activated: { label: '已开通', className: 'bg-green-50 text-green-600 border border-green-200' },
  expired: { label: '已过期', className: 'bg-gray-50 text-gray-500 border border-gray-200' },
};

const methodColors: Record<string, string> = {
  GET: 'bg-green-50 text-green-700',
  POST: 'bg-blue-50 text-blue-700',
  PUT: 'bg-yellow-50 text-yellow-700',
  DELETE: 'bg-red-50 text-red-700',
};

function generateTags(cap: OpenCapability): string[] {
  const tags: string[] = [];
  if (cap.applyCount > 4000) tags.push('热门');
  if (cap.status === 'open' && cap.applyCount < 2500) tags.push('新上线');
  if (cap.status === 'activated') tags.push('推荐');
  return tags;
}

export default function MarketPage() {
  const capabilities = useAppStore((state) => state.capabilities);
  const applyForCapability = useAppStore((state) => state.applyForCapability);

  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCapability, setSelectedCapability] = useState<OpenCapability | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filteredCapabilities = useMemo(() => {
    return capabilities.filter((cap) => {
      const matchCategory = activeCategory === 'all' || cap.category === activeCategory;
      const matchSearch =
        !searchQuery ||
        cap.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cap.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [capabilities, activeCategory, searchQuery]);

  const handleCardClick = (cap: OpenCapability) => {
    setSelectedCapability(cap);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setTimeout(() => setSelectedCapability(null), 300);
  };

  const handleApply = () => {
    if (selectedCapability && selectedCapability.status === 'open') {
      applyForCapability(selectedCapability.id);
      setSelectedCapability({ ...selectedCapability, status: 'applying', applyCount: selectedCapability.applyCount + 1 });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <Store size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">能力广场</h1>
              <p className="text-sm text-gray-500 mt-0.5">探索平台开放能力，快速接入业务场景</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="搜索能力名称或描述..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
              />
            </div>
          </div>

          <div className="mt-5 flex items-end gap-6 relative">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => setActiveCategory(cat.key)}
                className={cn(
                  'pb-2 text-sm font-medium transition-colors relative z-10',
                  activeCategory === cat.key ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                )}
              >
                {cat.label}
              </button>
            ))}
            <div className="absolute bottom-0 h-0.5 bg-blue-600 rounded-full transition-all duration-300 ease-out -z-0"
              style={{
                width: categories.find((c) => c.key === activeCategory)
                  ? `${categories.findIndex((c) => c.key === activeCategory) * 72 + 48}px`
                  : '48px',
                transform: `translateX(${categories.findIndex((c) => c.key === activeCategory) * 72}px)`,
                marginLeft: '12px',
              }}
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {filteredCapabilities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Search className="text-gray-400" size={28} />
            </div>
            <p className="text-gray-500 text-sm">暂无匹配的能力，请尝试其他关键词或分类</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCapabilities.map((cap) => {
              const tags = generateTags(cap);
              return (
                <div
                  key={cap.id}
                  onClick={() => handleCardClick(cap)}
                  className="group bg-white rounded-2xl border border-gray-200 p-5 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-gray-200/60 hover:border-blue-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center text-2xl', iconBgColors[cap.category])}>
                      {cap.icon}
                    </div>
                    <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium', statusConfig[cap.status].className)}>
                      {statusConfig[cap.status].label}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {cap.name}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed mb-4 line-clamp-2">
                    {cap.description}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          'px-2 py-0.5 rounded-md text-xs font-medium',
                          tag === '热门' && 'bg-red-50 text-red-600',
                          tag === '新上线' && 'bg-cyan-50 text-cyan-600',
                          tag === '推荐' && 'bg-blue-50 text-blue-600'
                        )}
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-gray-50 text-gray-500">
                      {cap.applyCount.toLocaleString()} 次接入
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-xs text-gray-400">
                      {cap.apiList.length} 个接口
                    </span>
                    <button className="flex items-center gap-1 text-sm font-medium text-blue-600 group-hover:gap-2 transition-all">
                      查看详情
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
        {selectedCapability && (
          <>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-xl', iconBgColors[selectedCapability.category])}>
                  {selectedCapability.icon}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{selectedCapability.name}</h2>
                  <span className={cn('inline-block mt-0.5 px-2 py-0.5 rounded-full text-xs font-medium', statusConfig[selectedCapability.status].className)}>
                    {statusConfig[selectedCapability.status].label}
                  </span>
                </div>
              </div>
              <button
                onClick={handleCloseDrawer}
                className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-blue-600 rounded-full" />
                  能力介绍
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 rounded-xl p-4">
                  {selectedCapability.fullDescription}
                </p>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-blue-600 rounded-full" />
                  API 列表
                </h3>
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600">
                        <th className="text-left font-medium px-4 py-3">名称</th>
                        <th className="text-left font-medium px-4 py-3 w-16">方法</th>
                        <th className="text-left font-medium px-4 py-3">路径</th>
                        <th className="text-left font-medium px-4 py-3">描述</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedCapability.apiList.map((api, idx) => (
                        <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-900">{api.name}</td>
                          <td className="px-4 py-3">
                            <span className={cn('px-2 py-0.5 rounded text-xs font-mono font-semibold', methodColors[api.method])}>
                              {api.method}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-gray-700">{api.path}</td>
                          <td className="px-4 py-3 text-gray-500 text-xs">{api.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-blue-600 rounded-full" />
                  权限边界
                </h3>
                <ul className="space-y-2">
                  {selectedCapability.permissionBoundaries.map((item, idx) => (
                    <li
                      key={idx}
                      className={cn(
                        'flex items-start gap-3 p-3 rounded-xl text-sm',
                        idx < 2 ? 'bg-green-50 text-green-800' : 'bg-yellow-50 text-yellow-800'
                      )}
                    >
                      {idx < 2 ? (
                        <Check size={18} className="flex-shrink-0 mt-0.5 text-green-600" />
                      ) : (
                        <AlertCircle size={18} className="flex-shrink-0 mt-0.5 text-yellow-600" />
                      )}
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 bg-blue-600 rounded-full" />
                  定价方案
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {selectedCapability.pricing.slice(0, 3).map((tier, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        'rounded-xl border p-4 transition-all',
                        idx === 1
                          ? 'border-blue-500 bg-gradient-to-b from-blue-50/50 to-white shadow-lg shadow-blue-500/10 relative'
                          : 'border-gray-200 bg-white hover:border-blue-300'
                      )}
                    >
                      {idx === 1 && (
                        <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full font-medium">
                          推荐
                        </span>
                      )}
                      <div className="text-center">
                        <h4 className="text-sm font-bold text-gray-900 mb-2">{tier.name}</h4>
                        <div className="mb-2">
                          <span className="text-2xl font-bold text-blue-600">¥{tier.price}</span>
                        </div>
                        <p className="text-xs text-gray-500 mb-3">
                          {tier.quota === -1 ? '不限量' : tier.quota.toLocaleString()}
                          <span className="ml-1">{tier.unit.includes('次/月') ? '' : tier.unit.split('（')[0] || tier.unit}</span>
                        </p>
                        <div className="text-xs text-gray-400 pt-3 border-t border-gray-100">
                          {tier.quota === -1 ? '无调用上限' : `${tier.quota.toLocaleString()} 额度`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              <button
                onClick={handleApply}
                disabled={selectedCapability.status !== 'open'}
                className={cn(
                  'w-full py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2',
                  selectedCapability.status === 'open'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                )}
              >
                {selectedCapability.status === 'open' && '申请接入'}
                {selectedCapability.status === 'applying' && '审核中，请耐心等待'}
                {selectedCapability.status === 'activated' && '已开通，可直接使用'}
                {selectedCapability.status === 'expired' && '服务已过期'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
