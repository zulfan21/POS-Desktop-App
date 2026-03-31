import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  BarChart3, 
  Users,
  Store,
  Database,
  Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

type Page = 'dashboard' | 'pos' | 'products' | 'reports' | 'users' | 'backup' | 'settings';

interface SidebarProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

interface MenuItem {
  id: Page;
  label: string;
  icon: React.ElementType;
  adminOnly: boolean;
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, adminOnly: false },
  { id: 'pos', label: 'POS', icon: ShoppingCart, adminOnly: false },
  { id: 'products', label: 'Products', icon: Package, adminOnly: true },
  { id: 'reports', label: 'Reports', icon: BarChart3, adminOnly: true },
  { id: 'users', label: 'Users', icon: Users, adminOnly: true },
  { id: 'backup', label: 'Backup', icon: Database, adminOnly: true },
  { id: 'settings', label: 'Settings', icon: Settings, adminOnly: true },
];

export function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const visibleItems = menuItems.filter(item => 
    !item.adminOnly || isAdmin
  );

  return (
    <motion.aside
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 shadow-sm z-50 flex flex-col"
    >
      {/* Logo */}
      <div className="p-6 border-b border-slate-100">
        <motion.div 
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
        >
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Store className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-slate-800">POS System</h1>
            <p className="text-xs text-slate-500">Offline Desktop</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <motion.li key={item.id}>
                <motion.button
                  onClick={() => onPageChange(item.id)}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 relative",
                    isActive 
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25" 
                      : "text-slate-600 hover:bg-slate-100"
                  )}
                >
                  <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-slate-500")} />
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute right-4 w-1.5 h-1.5 bg-white rounded-full"
                    />
                  )}
                </motion.button>
              </motion.li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-4">
          <p className="text-xs text-slate-500 text-center">
            Logged in as: <span className="font-medium text-slate-700">{user?.name}</span>
          </p>
          <p className="text-xs text-slate-400 text-center mt-1 capitalize">
            {user?.role}
          </p>
        </div>
      </div>
    </motion.aside>
  );
}
