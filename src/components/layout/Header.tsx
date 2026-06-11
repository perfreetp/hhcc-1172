import { useLocation } from 'react-router-dom';
import { Bell, HelpCircle, Search } from 'lucide-react';
import type { FC } from 'react';
import { cn } from '@/lib/utils';

const pageTitleMap: Record<string, string> = {
  '/apply': '入驻申请',
  '/review': '资质审核',
  '/market': '能力广场',
  '/tickets': '接入工单',
  '/sandbox': '测试沙箱',
  '/acceptance': '上线验收',
  '/billing': '账单中心',
  '/rating': '服务评价',
};

const getPageTitle = (pathname: string): string => {
  for (const [path, title] of Object.entries(pageTitleMap)) {
    if (pathname.startsWith(path)) {
      return title;
    }
  }
  return '首页';
};

const Header: FC = () => {
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);
  const unreadCount = 5;

  return (
    <header
      className={cn(
        'flex h-[60px] items-center justify-between border-b px-6',
        'bg-gray-50 border-gray-200'
      )}
    >
      <h1 className="text-lg font-semibold text-gray-800">{pageTitle}</h1>

      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="搜索文档/API..."
            className={cn(
              'h-9 w-64 rounded-md border border-gray-200 bg-white pl-9 pr-4 text-sm',
              'text-gray-700 placeholder:text-gray-400',
              'focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100',
              'transition-all duration-200'
            )}
          />
        </div>

        <button
          type="button"
          className={cn(
            'relative flex h-9 w-9 items-center justify-center rounded-md',
            'text-gray-500 hover:bg-gray-200 hover:text-gray-700',
            'transition-colors duration-200'
          )}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span
              className={cn(
                'absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full',
                'bg-red-500 px-1 text-[10px] font-medium text-white'
              )}
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-md',
            'text-gray-500 hover:bg-gray-200 hover:text-gray-700',
            'transition-colors duration-200'
          )}
        >
          <HelpCircle className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};

export default Header;
