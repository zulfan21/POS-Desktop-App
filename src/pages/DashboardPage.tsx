import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Receipt,
  Package,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
} from 'recharts';

interface DashboardStats {
  totalRevenue: number;
  totalProfit: number;
  totalTransactions: number;
  totalProducts: number;
  lowStockCount: number;
  todayRevenue: number;
  todayProfit: number;
  todayTransactions: number;
}

export function DashboardPage() {
  const { transactions, products, variants, getLowStockVariants } = useData();
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalProfit: 0,
    totalTransactions: 0,
    totalProducts: 0,
    lowStockCount: 0,
    todayRevenue: 0,
    todayProfit: 0,
    todayTransactions: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);

  const lowStockVariants = getLowStockVariants();

  useEffect(() => {
    calculateStats();
    generateChartData();
  }, [transactions, products, variants]);

  const calculateStats = () => {
    const today = new Date().toISOString().split('T')[0];
    
    const todayTransactions = transactions.filter(t => t.date.startsWith(today));
    const todayRevenue = todayTransactions.reduce((sum, t) => sum + t.total_amount, 0);
    const todayProfit = todayTransactions.reduce((sum, t) => sum + t.profit, 0);

    const totalRevenue = transactions.reduce((sum, t) => sum + t.total_amount, 0);
    const totalProfit = transactions.reduce((sum, t) => sum + t.profit, 0);
    const lowStockCount = lowStockVariants.length;

    setStats({
      totalRevenue,
      totalProfit,
      totalTransactions: transactions.length,
      totalProducts: products.length,
      lowStockCount,
      todayRevenue,
      todayProfit,
      todayTransactions: todayTransactions.length,
    });
  };

  const generateChartData = () => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const data = last7Days.map(date => {
      const dayTransactions = transactions.filter(t => t.date.startsWith(date));
      const revenue = dayTransactions.reduce((sum, t) => sum + t.total_amount, 0);
      const profit = dayTransactions.reduce((sum, t) => sum + t.profit, 0);
      
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        revenue,
        profit,
      };
    });

    setChartData(data);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const isAdmin = user?.role === 'admin';

  const statCards = [
    {
      title: "Today's Revenue",
      value: formatCurrency(stats.todayRevenue),
      change: `${stats.todayTransactions} transactions`,
      icon: DollarSign,
      bgColor: 'bg-emerald-50',
      iconColor: 'text-emerald-600',
    },
    {
      title: "Today's Profit",
      value: formatCurrency(stats.todayProfit),
      change: stats.todayRevenue > 0 
        ? `${((stats.todayProfit / stats.todayRevenue) * 100).toFixed(1)}% margin` 
        : '0% margin',
      icon: TrendingUp,
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600',
    },
    ...(isAdmin ? [
      {
        title: 'Total Revenue',
        value: formatCurrency(stats.totalRevenue),
        change: `${stats.totalTransactions} total transactions`,
        icon: Receipt,
        bgColor: 'bg-violet-50',
        iconColor: 'text-violet-600',
      },
      {
        title: 'Total Profit',
        value: formatCurrency(stats.totalProfit),
        change: stats.totalRevenue > 0 
          ? `${((stats.totalProfit / stats.totalRevenue) * 100).toFixed(1)}% margin` 
          : '0% margin',
        icon: TrendingUp,
        bgColor: 'bg-amber-50',
        iconColor: 'text-amber-600',
      },
    ] : []),
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="space-y-6">
      {/* Low Stock Alert */}
      {lowStockVariants.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-xl p-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <div className="flex-1">
              <p className="text-red-800 font-medium">Low Stock Alert</p>
              <p className="text-red-600 text-sm">
                {lowStockVariants.length} product variant(s) have stock less than 5
              </p>
            </div>
            <Badge variant="destructive" className="text-xs">
              Action Required
            </Badge>
          </div>
        </motion.div>
      )}

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {statCards.map((stat, index) => (
          <motion.div key={index} variants={itemVariants}>
            <Card className="border-0 shadow-lg shadow-slate-200/50 overflow-hidden hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-2">{stat.value}</p>
                    <p className="text-xs text-slate-400 mt-1">{stat.change}</p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Row - Admin Only */}
      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <Card className="border-0 shadow-lg shadow-slate-200/50">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-800">
                  Revenue & Profit (Last 7 Days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#fff', 
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
                      <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} name="Profit" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="border-0 shadow-lg shadow-slate-200/50 h-full">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-800">
                  Inventory Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
                    <Package className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-800">{stats.totalProducts}</p>
                    <p className="text-sm text-slate-500">Total Products</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    stats.lowStockCount > 0 ? 'bg-red-50' : 'bg-emerald-50'
                  }`}>
                    <TrendingDown className={`w-6 h-6 ${
                      stats.lowStockCount > 0 ? 'text-red-600' : 'text-emerald-600'
                    }`} />
                  </div>
                  <div>
                    <p className={`text-2xl font-bold ${
                      stats.lowStockCount > 0 ? 'text-red-600' : 'text-slate-800'
                    }`}>{stats.lowStockCount}</p>
                    <p className="text-sm text-slate-500">Low Stock Items</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-cyan-50 rounded-xl flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6 text-cyan-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-800">{variants.length}</p>
                    <p className="text-sm text-slate-500">Total Variants</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}
