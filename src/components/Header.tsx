import { motion } from 'framer-motion';
import { LogOut, User, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';

type Page = 'dashboard' | 'pos' | 'products' | 'reports' | 'users' | 'backup' | 'settings';

interface HeaderProps {
  currentPage: Page;
}

const pageTitles: Record<Page, string> = {
  dashboard: 'Dashboard',
  pos: 'Point of Sale',
  products: 'Product Management',
  reports: 'Financial Reports',
  users: 'User Management',
  backup: 'Backup & Restore',
  settings: 'Settings',
};

export function Header({ currentPage }: HeaderProps) {
  const { user, logout } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-40"
    >
      <div>
        <motion.h2 
          key={currentPage}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-2xl font-bold text-slate-800"
        >
          {pageTitles[currentPage] || 'POS System'}
        </motion.h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Welcome back, {user?.name || 'User'}
        </p>
      </div>

      <div className="flex items-center gap-6">
        {/* Date & Time */}
        <div className="flex items-center gap-2 text-slate-600 bg-slate-50 px-4 py-2 rounded-lg">
          <Clock className="w-4 h-4" />
          <div className="text-sm">
            <span className="font-medium">{formatTime(currentTime)}</span>
            <span className="mx-2 text-slate-300">|</span>
            <span className="text-slate-500">{formatDate(currentTime)}</span>
          </div>
        </div>

        {/* User Info */}
        <div className="flex items-center gap-3">
          <Avatar className="w-10 h-10 border-2 border-blue-500/20">
            <AvatarFallback className="bg-blue-50 text-blue-600 font-medium">
              <User className="w-5 h-5" />
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-slate-800">{user?.name}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>
        </div>

        {/* Logout Button */}
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            variant="outline"
            size="sm"
            onClick={logout}
            className="flex items-center gap-2 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </motion.div>
      </div>
    </motion.header>
  );
}
