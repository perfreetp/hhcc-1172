import { NavLink, useLocation } from 'react-router-dom';
import {
  FileCheck,
  ClipboardCheck,
  Store,
  Ticket,
  FlaskConical,
  Rocket,
  Receipt,
  Star,
  Handshake,
} from 'lucide-react';
import type { FC } from 'react';
import { cn } from '@/lib/utils';

interface NavItem {
  to: string;
  label: string;
  icon: FC<{ className?: string }>;
}

const navItems: NavItem[] = [
  { to: '/apply', label: '入驻申请', icon: FileCheck },
  { to: '/review', label: '资质审核', icon: ClipboardCheck },
  { to: '/market', label: '能力广场', icon: Store },
  { to: '/tickets', label: '接入工单', icon: Ticket },
  { to: '/sandbox', label: '测试沙箱', icon: FlaskConical },
  { to: '/acceptance', label: '上线验收', icon: Rocket },
  { to: '/billing', label: '账单中心', icon: Receipt },
  { to: '/rating', label: '服务评价', icon: Star },
];

const currentUser = {
  name: '张三',
  role: '平台管理员',
};

const Sidebar: FC = () => {
  const location = useLocation();

  return (
    <aside
      className="flex h-screen w-60 flex-col"
      style={{ backgroundColor: '#0F172A' }}
    >
      <div className="flex h-16 items-center gap-3 border-b border-slate-700/50 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-700">
          <Handshake className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-semibold text-white">伙伴开放平台</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive: navIsActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  navIsActive || isActive
                    ? 'text-white shadow-lg'
                    : 'text-slate-300 hover:bg-slate-700/40 hover:text-white'
                )
              }
              style={
                location.pathname.startsWith(item.to)
                  ? { backgroundImage: 'linear-gradient(to right, #1E40AF, #3B82F6)' }
                  : undefined
              }
            >
              <Icon
                className={cn(
                  'h-5 w-5 flex-shrink-0 transition-colors duration-200',
                  location.pathname.startsWith(item.to)
                    ? 'text-white'
                    : 'text-slate-400 group-hover:text-white'
                )}
              />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-700/50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-base font-semibold text-white">
            {currentUser.name.charAt(0)}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-sm font-medium text-white">
              {currentUser.name}
            </span>
            <span className="truncate text-xs text-slate-400">
              {currentUser.role}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
