import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  FileSpreadsheet,
  Trash2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { toast } from "sonner";
import ExcelJS from "exceljs";

type Period = "daily" | "weekly" | "monthly" | "custom";

interface ReportData {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  totalTransactions: number;
  bestSellingProducts: {
    productName: string;
    variantName: string;
    quantity: number;
    revenue: number;
    profit: number;
  }[];
  dailyData: {
    date: string;
    revenue: number;
    profit: number;
    transactions: number;
  }[];
}

export function ReportsPage() {
  const { transactions, transactionItems, deleteTransaction, refreshData } =
    useData();
  const { user } = useAuth();
  const [period, setPeriod] = useState<Period>("daily");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reportData, setReportData] = useState<ReportData>({
    totalRevenue: 0,
    totalCost: 0,
    totalProfit: 0,
    totalTransactions: 0,
    bestSellingProducts: [],
    dailyData: [],
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState<number | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    generateReport();
  }, [period, startDate, endDate, transactions, transactionItems]);

  const getDateRange = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let start = new Date(today);
    let end = new Date(today);
    end.setHours(23, 59, 59, 999);

    switch (period) {
      case "daily":
        break;
      case "weekly":
        start.setDate(today.getDate() - 7);
        break;
      case "monthly":
        start.setMonth(today.getMonth() - 1);
        break;
      case "custom":
        if (startDate && endDate) {
          start = new Date(startDate);
          end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
        }
        break;
    }

    return { start, end };
  };

  const generateReport = () => {
    const { start, end } = getDateRange();

    const filteredTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return date >= start && date <= end;
    });

    const filteredItems = transactionItems.filter((item) =>
      filteredTransactions.some((t) => t.id === item.transaction_id),
    );

    const totalRevenue = filteredTransactions.reduce(
      (sum, t) => sum + t.total_amount,
      0,
    );
    const totalCost = filteredTransactions.reduce(
      (sum, t) => sum + t.total_cost,
      0,
    );
    const totalProfit = filteredTransactions.reduce(
      (sum, t) => sum + t.profit,
      0,
    );

    const productSales: Record<
      string,
      {
        productName: string;
        variantName: string;
        quantity: number;
        revenue: number;
        profit: number;
      }
    > = {};

    filteredItems.forEach((item) => {
      const key = `${item.product_name}-${item.variant_name}`;
      if (!productSales[key]) {
        productSales[key] = {
          productName: item.product_name,
          variantName: item.variant_name,
          quantity: 0,
          revenue: 0,
          profit: 0,
        };
      }
      productSales[key].quantity += item.quantity;
      productSales[key].revenue += item.subtotal;
      productSales[key].profit += item.profit;
    });

    const bestSellingProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    const dailyDataMap: Record<
      string,
      { revenue: number; profit: number; transactions: number }
    > = {};

    filteredTransactions.forEach((t) => {
      const date = t.date.split("T")[0];
      if (!dailyDataMap[date]) {
        dailyDataMap[date] = { revenue: 0, profit: 0, transactions: 0 };
      }
      dailyDataMap[date].revenue += t.total_amount;
      dailyDataMap[date].profit += t.profit;
      dailyDataMap[date].transactions += 1;
    });

    const dailyData = Object.entries(dailyDataMap)
      .map(([date, data]) => ({
        date: new Date(date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        ...data,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    setReportData({
      totalRevenue,
      totalCost,
      totalProfit,
      totalTransactions: filteredTransactions.length,
      bestSellingProducts,
      dailyData,
    });
  };

  const exportToExcel = async () => {
    const { start, end } = getDateRange();

    const filteredTransactions = transactions.filter((t) => {
      const date = new Date(t.date);
      return date >= start && date <= end;
    });

    const workbook = new ExcelJS.Workbook();

    // Summary Sheet - Horizontal layout
    const summarySheet = workbook.addWorksheet("Summary");
    summarySheet.addRow(["Financial Report Summary"]);
    summarySheet.addRow([]);
    summarySheet.addRow(["Period", period.toUpperCase()]);
    summarySheet.addRow([
      "Date Range",
      `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`,
    ]);
    summarySheet.addRow(["Generated At", new Date().toLocaleString()]);
    summarySheet.addRow([]);

    // Horizontal category layout
    summarySheet.addRow([
      "Category",
      "Total Revenue",
      "Total Cost (Modal)",
      "Net Profit (Laba)",
      "Transactions",
    ]);
    summarySheet.addRow([
      "Amount",
      reportData.totalRevenue,
      reportData.totalCost,
      reportData.totalProfit,
      reportData.totalTransactions,
    ]);
    summarySheet.addRow([]);
    summarySheet.addRow([
      "Profit Margin",
      `${((reportData.totalProfit / reportData.totalRevenue) * 100).toFixed(2)}%`,
    ]);

    // Transactions Sheet - Horizontal layout
    const transactionsSheet = workbook.addWorksheet("Transactions");
    transactionsSheet.addRow([
      "Transaction ID",
      "Date",
      "Cashier",
      "Revenue",
      "Cost",
      "Profit",
      "Payment Method",
    ]);

    filteredTransactions.forEach((t) => {
      transactionsSheet.addRow([
        t.id,
        new Date(t.date).toLocaleString(),
        t.cashier_name,
        t.total_amount,
        t.total_cost,
        t.profit,
        t.payment_method,
      ]);
    });

    const itemsSheet = workbook.addWorksheet("Transaction Details");
    itemsSheet.addRow([
      "Transaction ID",
      "Date",
      "Product",
      "Variant",
      "Quantity",
      "Selling Price",
      "Subtotal",
      "Profit",
    ]);

    // ambil item sesuai filter transaksi
    const filteredItems = transactionItems.filter((item) =>
      filteredTransactions.some((t) => t.id === item.transaction_id),
    );

    filteredItems.forEach((item) => {
      const trx = filteredTransactions.find(
        (t) => t.id === item.transaction_id,
      );

      itemsSheet.addRow([
        item.transaction_id,
        trx ? new Date(trx.date).toLocaleString() : "",
        item.product_name,
        item.variant_name,
        item.quantity,
        item.selling_price,
        item.subtotal,
        item.profit,
      ]);
    });
    // Best Selling Products Sheet - Horizontal layout
    const productsSheet = workbook.addWorksheet("Best Selling Products");
    productsSheet.addRow([
      "Product",
      "Variant",
      "Category",
      "Quantity Sold",
      "Revenue",
      "Profit",
      "Margin %",
    ]);

    reportData.bestSellingProducts.forEach((p) => {
      const margin =
        p.revenue > 0 ? ((p.profit / p.revenue) * 100).toFixed(1) : "0";
      productsSheet.addRow([
        p.productName,
        p.variantName,
        "Product",
        p.quantity,
        p.revenue,
        p.profit,
        `${margin}%`,
      ]);
    });

    // Daily Breakdown Sheet - Horizontal layout
    const dailySheet = workbook.addWorksheet("Daily Breakdown");
    dailySheet.addRow(["Date", "Revenue", "Cost", "Profit", "Transactions"]);
    reportData.dailyData.forEach((d) => {
      dailySheet.addRow([
        d.date,
        d.revenue,
        d.revenue - d.profit,
        d.profit,
        d.transactions,
      ]);
    });

    const buffer = await workbook.xlsx.writeBuffer();

    const result = await window.electronAPI.export.excel({
      buffer: Array.from(new Uint8Array(buffer)),
      fileName: `POS-Report-${period}-${new Date().toISOString().split("T")[0]}.xlsx`,
    });

    if (result.success) {
      toast.success("Report exported successfully");
    } else {
      toast.error("Failed to export report");
    }
  };

  const handleDeleteClick = (transactionId: number) => {
    setTransactionToDelete(transactionId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteTransaction = async () => {
    if (!transactionToDelete) return;

    setIsDeleting(true);
    try {
      const result =
        await window.electronAPI.db.deleteTransaction(transactionToDelete);
      if (result.success) {
        deleteTransaction(transactionToDelete);
        await refreshData();
        toast.success("Transaction deleted and stock restored");
      }
    } catch (error) {
      toast.error("Failed to delete transaction");
    }
    setIsDeleting(false);
    setDeleteDialogOpen(false);
    setTransactionToDelete(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const pieData = [
    { name: "Cost (Modal)", value: reportData.totalCost, color: "#ef4444" },
    { name: "Profit (Laba)", value: reportData.totalProfit, color: "#10b981" },
  ];

  // Only admin can access reports
  if (user?.role !== "admin") {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="p-8 text-center">
          <p className="text-slate-500">
            You don&apos;t have permission to view reports.
          </p>
          <p className="text-sm text-slate-400 mt-2">
            Please contact an administrator.
          </p>
        </Card>
      </div>
    );
  }

  const { start, end } = getDateRange();
  const filteredTransactions = transactions
    .filter((t) => {
      const date = new Date(t.date);
      return date >= start && date <= end;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="border-0 shadow-lg shadow-slate-200/50 h-full">
        <CardContent className="p-6 h-full flex flex-col justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-slate-500" />
              <span className="font-medium text-slate-700">Period:</span>
            </div>
            <div className="flex gap-2">
              {(["daily", "weekly", "monthly", "custom"] as Period[]).map(
                (p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`px-4 py-2 rounded-lg font-medium capitalize transition-all ${
                      period === p
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {p}
                  </button>
                ),
              )}
            </div>
            {period === "custom" && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg"
                />
                <span className="text-slate-500">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            )}
            <div className="flex-1" />
            <Button onClick={exportToExcel} variant="outline">
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-lg shadow-slate-200/50 h-full">
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Revenue
                  </p>
                  <p className="text-2xl font-bold text-slate-800 mt-2">
                    {formatCurrency(reportData.totalRevenue)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-lg shadow-slate-200/50 h-full">
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Cost (Modal)
                  </p>
                  <p className="text-2xl font-bold text-slate-800 mt-2">
                    {formatCurrency(reportData.totalCost)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-lg shadow-slate-200/50 h-full">
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Net Profit (Laba)
                  </p>
                  <p className="text-2xl font-bold text-slate-800 mt-2">
                    {formatCurrency(reportData.totalProfit)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {reportData.totalRevenue > 0
                      ? `${((reportData.totalProfit / reportData.totalRevenue) * 100).toFixed(1)}% margin`
                      : "0% margin"}
                  </p>
                </div>
                <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-0 shadow-lg shadow-slate-200/50 h-full">
            <CardContent className="p-6 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Transactions
                  </p>
                  <p className="text-2xl font-bold text-slate-800 mt-2">
                    {reportData.totalTransactions}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {reportData.totalTransactions > 0
                      ? `${formatCurrency(reportData.totalRevenue / reportData.totalTransactions)} avg`
                      : "No transactions"}
                  </p>
                </div>
                <div className="w-12 h-12 bg-violet-50 rounded-xl flex items-center justify-center">
                  <Package className="w-6 h-6 text-violet-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card className="border-0 shadow-lg shadow-slate-200/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Revenue & Profit Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reportData.dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => formatCurrency(value)}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Revenue"
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    stroke="#10b981"
                    strokeWidth={2}
                    name="Profit"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Profit Distribution */}
        <Card className="border-0 shadow-lg shadow-slate-200/50">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Profit Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-slate-600">{item.name}</span>
                  <span className="text-sm font-semibold">
                    {formatCurrency(item.value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transactions List with Delete */}
      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Recent Transactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-3 px-4 font-medium text-slate-600">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">
                    Cashier
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">
                    Amount
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">
                    Profit
                  </th>
                  <th className="text-center py-3 px-4 font-medium text-slate-600">
                    Payment
                  </th>
                  <th className="text-center py-3 px-4 font-medium text-slate-600">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.slice(0, 20).map((transaction) => (
                  <motion.tr
                    key={transaction.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-b border-slate-50 hover:bg-slate-50"
                  >
                    <td className="py-3 px-4 text-sm">
                      {new Date(transaction.date).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      {transaction.cashier_name}
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      {formatCurrency(transaction.total_amount)}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-600">
                      {formatCurrency(transaction.profit)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant="secondary" className="capitalize">
                        {transaction.payment_method}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex justify-center items-center">
                        <button
                          onClick={() => handleDeleteClick(transaction.id)}
                          className="w-8 h-8 bg-red-50 rounded-lg flex items-center justify-center hover:bg-red-100 text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
                {filteredTransactions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No transactions found for this period
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Best Selling Products */}
      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Best Selling Products
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-3 px-4 font-medium text-slate-600">
                    Product
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-slate-600">
                    Variant
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">
                    Quantity
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">
                    Revenue
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">
                    Profit
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-slate-600">
                    Margin
                  </th>
                </tr>
              </thead>
              <tbody>
                {reportData.bestSellingProducts.map((product, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-slate-50 hover:bg-slate-50"
                  >
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {product.productName}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {product.variantName}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Badge variant="secondary">{product.quantity}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">
                      {formatCurrency(product.revenue)}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-emerald-600">
                      {formatCurrency(product.profit)}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-500">
                      {product.revenue > 0
                        ? `${((product.profit / product.revenue) * 100).toFixed(1)}%`
                        : "0%"}
                    </td>
                  </motion.tr>
                ))}
                {reportData.bestSellingProducts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No sales data available for this period
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Transaction Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Delete Transaction
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-amber-50 rounded-lg p-4">
              <p className="text-amber-800 font-medium">Warning</p>
              <p className="text-amber-600 text-sm mt-1">
                Deleting this transaction will restore stock to the
                corresponding products/variants. This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={confirmDeleteTransaction}
                disabled={isDeleting}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Yes, Delete
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
