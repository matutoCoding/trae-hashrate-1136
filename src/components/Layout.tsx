import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Calendar,
  Tags,
  ListChecks,
  Receipt,
  Palette,
  Camera,
} from 'lucide-react';

const navItems = [
  { path: '/', label: '数据总览', icon: LayoutDashboard },
  { path: '/studios', label: '影棚管理', icon: Building2 },
  { path: '/schedule', label: '排期日历', icon: Calendar },
  { path: '/pricing', label: '计费档位', icon: Tags },
  { path: '/bookings', label: '预约订单', icon: ListChecks },
  { path: '/bills', label: '账单管理', icon: Receipt },
  { path: '/scenes', label: '布景方案', icon: Palette },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex bg-warm-gradient">
      <aside className="w-64 bg-charcoal-700 text-white flex flex-col">
        <div className="p-6 border-b border-charcoal-600">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-gradient flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-amber-300">Lumen</h1>
              <p className="text-xs text-charcoal-300">共享影棚系统</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path);
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-amber-gradient text-white shadow-amber'
                    : 'text-charcoal-200 hover:bg-charcoal-600 hover:text-amber-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-charcoal-600">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-charcoal-900 font-semibold text-sm">
              管
            </div>
            <div>
              <p className="text-sm font-medium">管理员</p>
              <p className="text-xs text-charcoal-400">系统管理员</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="min-h-screen p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
