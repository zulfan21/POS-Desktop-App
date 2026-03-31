import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  QrCode,
  X,
  Check,
  Printer,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useData } from "@/context/DataContext";
import { useAuth } from "@/context/AuthContext";
import type { Product, Variant } from "@/types";
import { toast } from "sonner";

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  onComplete: (
    paymentMethod: "cash" | "qris" | "card",
    paymentAmount: number,
  ) => void;
}

function PaymentModal({
  isOpen,
  onClose,
  total,
  onComplete,
}: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "qris" | "card">(
    "cash",
  );
  const [paymentAmount, setPaymentAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const change = parseFloat(paymentAmount || "0") - total;

  const handleComplete = async () => {
    if (paymentMethod === "cash" && change < 0) {
      toast.error("Insufficient payment amount");
      return;
    }

    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsProcessing(false);
    onComplete(paymentMethod, parseFloat(paymentAmount || total.toString()));
    setPaymentAmount("");
  };

  const quickAmounts = [50000, 100000, 150000, 200000];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Total Display */}
          <div className="bg-blue-50 rounded-xl p-6 text-center">
            <p className="text-sm text-slate-500">Total Amount</p>
            <p className="text-3xl font-bold text-blue-600">
              {formatCurrency(total)}
            </p>
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Payment Method
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setPaymentMethod("cash")}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  paymentMethod === "cash"
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <Banknote
                  className={`w-6 h-6 ${paymentMethod === "cash" ? "text-blue-600" : "text-slate-500"}`}
                />
                <span
                  className={`text-sm font-medium ${paymentMethod === "cash" ? "text-blue-600" : "text-slate-600"}`}
                >
                  Cash
                </span>
              </button>
              <button
                onClick={() => setPaymentMethod("qris")}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  paymentMethod === "qris"
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <QrCode
                  className={`w-6 h-6 ${paymentMethod === "qris" ? "text-blue-600" : "text-slate-500"}`}
                />
                <span
                  className={`text-sm font-medium ${paymentMethod === "qris" ? "text-blue-600" : "text-slate-600"}`}
                >
                  QRIS
                </span>
              </button>
              <button
                onClick={() => setPaymentMethod("card")}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  paymentMethod === "card"
                    ? "border-blue-500 bg-blue-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <CreditCard
                  className={`w-6 h-6 ${paymentMethod === "card" ? "text-blue-600" : "text-slate-500"}`}
                />
                <span
                  className={`text-sm font-medium ${paymentMethod === "card" ? "text-blue-600" : "text-slate-600"}`}
                >
                  Card
                </span>
              </button>
            </div>
          </div>

          {/* Cash Payment Input */}
          {paymentMethod === "cash" && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-700">
                Payment Amount
              </label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="h-12 text-lg"
              />
              <div className="flex gap-2">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setPaymentAmount(amount.toString())}
                    className="flex-1 py-2 px-3 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium text-slate-700 transition-colors"
                  >
                    {(amount / 1000).toFixed(0)}K
                  </button>
                ))}
              </div>
              {parseFloat(paymentAmount || "0") > 0 && (
                <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                  <span className="text-sm text-emerald-700">Change</span>
                  <span className="text-lg font-bold text-emerald-700">
                    {formatCurrency(Math.max(0, change))}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* QRIS/Card Mock */}
          {(paymentMethod === "qris" || paymentMethod === "card") && (
            <div className="bg-slate-50 rounded-xl p-6 text-center">
              <div className="w-20 h-20 bg-white rounded-lg mx-auto mb-3 flex items-center justify-center border border-slate-200">
                {paymentMethod === "qris" ? (
                  <QrCode className="w-12 h-12 text-slate-800" />
                ) : (
                  <CreditCard className="w-12 h-12 text-slate-800" />
                )}
              </div>
              <p className="text-sm text-slate-500">
                {paymentMethod === "qris"
                  ? "Scan QR code with your payment app"
                  : "Insert or tap your card"}
              </p>
              <p className="text-xs text-slate-400 mt-1">(Mock Payment)</p>
            </div>
          )}

          {/* Complete Button */}
          <Button
            onClick={handleComplete}
            disabled={isProcessing || (paymentMethod === "cash" && change < 0)}
            className="w-full h-12 text-base font-medium bg-blue-600 hover:bg-blue-700"
          >
            {isProcessing ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              />
            ) : (
              <>
                <Check className="w-5 h-5 mr-2" />
                Complete Payment
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: any;
  items: any[];
}

function ReceiptModal({
  isOpen,
  onClose,
  transaction,
  items,
}: ReceiptModalProps) {
  const { settings } = useData();
  const [isPrinting, setIsPrinting] = useState(false);
  if (!transaction) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handlePrint = async () => {
    const element = document.getElementById("receipt");

    if (!element) {
      toast.error("Receipt not found");
      return;
    }

    setIsPrinting(true);

    const html = element.innerHTML;

    const result = await window.electronAPI.printReceipt(html);

    if (result.success) {
      toast.success("Sending to printer...");
      onClose(); // ✅ sekarang valid
    } else {
      toast.error("Print failed");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center">Receipt</DialogTitle>
        </DialogHeader>

        <div id="receipt" className="bg-white p-6 space-y-4 font-mono text-sm">
          {/* Header - Customizable */}
          <div className="text-center border-b border-dashed border-slate-300 pb-4">
            <h3 className="font-bold text-lg">
              {settings?.storeName || "POS SYSTEM"}
            </h3>
            <p className="text-slate-500">
              {settings?.storeAddress || "Offline Store"}
            </p>
            {settings?.storePhone && (
              <p className="text-slate-400 text-xs">{settings.storePhone}</p>
            )}
            <p className="text-slate-400 text-xs mt-1">
              {new Date(transaction.date).toLocaleString()}
            </p>
            <p className="text-slate-400 text-xs">Trx ID: {transaction.id}</p>
          </div>

          {/* Items */}
          <div className="space-y-2 py-2">
            {items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-xs">
                <div>
                  <p className="font-medium">{item.product_name}</p>
                  <p className="text-slate-500">
                    {item.variant_name} x{item.quantity}
                  </p>
                </div>
                <p className="text-right">{formatCurrency(item.subtotal)}</p>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="border-t border-dashed border-slate-300 pt-4 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(transaction.total_amount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment ({transaction.payment_method})</span>
              <span>{formatCurrency(transaction.payment_amount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Change</span>
              <span>{formatCurrency(transaction.change)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-200">
              <span>TOTAL</span>
              <span>{formatCurrency(transaction.total_amount)}</span>
            </div>
          </div>

          {/* Footer - Customizable */}
          <div className="text-center border-t border-dashed border-slate-300 pt-4">
            <p className="text-slate-500 text-xs">
              {settings?.receiptFooter || "Thank you for shopping!"}
            </p>
          </div>
        </div>

        <Button
          onClick={handlePrint}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          <Printer className="w-4 h-4 mr-2" />
          Print Receipt
        </Button>
      </DialogContent>
    </Dialog>
  );
}

export function POSPage() {
  const {
    products,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    getCartTotal,
    addTransaction,
    getProductVariants,
  } = useData();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<any>(null);
  const [lastItems, setLastItems] = useState<any[]>([]);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleAddToCart = () => {
    if (selectedProduct && selectedVariant) {
      if (selectedVariant.stock < quantity) {
        toast.error("Insufficient stock");
        return;
      }
      addToCart(selectedProduct, selectedVariant, quantity);
      setSelectedProduct(null);
      setSelectedVariant(null);
      setQuantity(1);
      toast.success("Added to cart");
    }
  };

  const handleCheckout = async (
    paymentMethod: "cash" | "qris" | "card",
    paymentAmount: number,
  ) => {
    const total = getCartTotal();
    const change = paymentAmount - total;

    let totalCost = 0;
    cart.forEach((item) => {
      totalCost += item.variant.cost_price * item.quantity;
    });
    const profit = total - totalCost;

    const transaction = {
      date: new Date().toISOString(),
      total_amount: total,
      total_cost: totalCost,
      profit: profit,
      payment_method: paymentMethod,
      payment_amount: paymentAmount,
      change: change,
      cashier_id: user?.id || 0,
      cashier_name: user?.name || "Unknown",
    };

    const items = cart.map((item) => ({
      product_id: item.product.id,
      product_name: item.product.name,
      variant_id: item.variant.id,
      variant_name: item.variant.name,
      quantity: item.quantity,
      cost_price: item.variant.cost_price,
      selling_price: item.variant.selling_price,
      subtotal: item.variant.selling_price * item.quantity,
      profit:
        (item.variant.selling_price - item.variant.cost_price) * item.quantity,
    }));

    try {
      const result = await window.electronAPI.db.addTransaction({
        transaction,
        items,
      });
      if (result.transaction) {
        addTransaction(result.transaction, result.items);
        setLastTransaction(result.transaction);
        setLastItems(items);
        clearCart();
        setIsPaymentOpen(false);
        setIsReceiptOpen(true);
        toast.success("Transaction completed successfully");
      }
    } catch (error) {
      toast.error("Failed to complete transaction");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="h-full flex gap-6">
      {/* Products Section */}
      <div className="flex-1 flex flex-col">
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </div>

        {/* Products Grid - Improved with larger images */}
        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-4">
            {filteredProducts.map((product) => {
              const productVariants = getProductVariants(product.id);
              const totalStock = productVariants.reduce(
                (sum, v) => sum + v.stock,
                0,
              );
              const minPrice =
                productVariants.length > 0
                  ? Math.min(...productVariants.map((v) => v.selling_price))
                  : 0;
              const isLowStock = totalStock < 5;

              return (
                <motion.button
                  key={product.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedProduct(product)}
                  className={`bg-white rounded-xl p-5 shadow-sm border-2 text-left hover:shadow-lg transition-all ${
                    isLowStock
                      ? "border-red-200 bg-red-50/30"
                      : "border-slate-200"
                  }`}
                >
                  {/* Larger Product Image */}
                  <div className="w-full h-40 bg-slate-100 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
                    {product.image_path ? (
                      <img
                        src={`file://${product.image_path}`}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package className="w-16 h-16 text-slate-300" />
                    )}
                  </div>

                  <h4 className="font-semibold text-slate-800 truncate text-lg">
                    {product.name}
                  </h4>
                  <p className="text-sm text-slate-500 mb-3">
                    {product.category}
                  </p>

                  <div className="flex items-center justify-between">
                    <Badge
                      variant={
                        totalStock > 10
                          ? "default"
                          : isLowStock
                            ? "destructive"
                            : "secondary"
                      }
                      className="text-xs"
                    >
                      {isLowStock
                        ? `Low Stock: ${totalStock}`
                        : `Stock: ${totalStock}`}
                    </Badge>
                    <span className="text-lg font-bold text-blue-600">
                      {formatCurrency(minPrice)}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Cart Section */}
      <Card className="w-96 flex flex-col border-0 shadow-lg shadow-slate-200/50">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShoppingCart className="w-5 h-5" />
            Cart ({cart.length} items)
          </CardTitle>
        </CardHeader>

        <ScrollArea className="flex-1">
          <CardContent className="p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Cart is empty</p>
                <p className="text-sm">Click a product to add</p>
              </div>
            ) : (
              cart.map((item) => (
                <motion.div
                  key={item.variant.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-slate-50 rounded-lg p-3"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-sm text-slate-800">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.variant.name}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.variant.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateCartQuantity(item.variant.id, item.quantity - 1)
                        }
                        className="w-6 h-6 bg-white rounded border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateCartQuantity(item.variant.id, item.quantity + 1)
                        }
                        className="w-6 h-6 bg-white rounded border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-semibold text-sm">
                      {formatCurrency(
                        item.variant.selling_price * item.quantity,
                      )}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
          </CardContent>
        </ScrollArea>

        {/* Cart Footer */}
        <div className="border-t border-slate-100 p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-medium">
              {formatCurrency(getCartTotal())}
            </span>
          </div>
          <Separator />
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-blue-600">
              {formatCurrency(getCartTotal())}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              onClick={clearCart}
              disabled={cart.length === 0}
              className="w-full"
            >
              <X className="w-4 h-4 mr-2" />
              Clear
            </Button>
            <Button
              onClick={() => setIsPaymentOpen(true)}
              disabled={cart.length === 0}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <Check className="w-4 h-4 mr-2" />
              Checkout
            </Button>
          </div>
        </div>
      </Card>

      {/* Product Variant Modal */}
      <Dialog
        open={!!selectedProduct}
        onOpenChange={() => setSelectedProduct(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedProduct?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-slate-500">
              {selectedProduct?.category}
            </p>

            <div className="space-y-2">
              <label className="text-sm font-medium">Select Variant</label>
              <div className="grid grid-cols-2 gap-2">
                {selectedProduct &&
                  getProductVariants(selectedProduct.id).map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      disabled={variant.stock === 0}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${
                        selectedVariant?.id === variant.id
                          ? "border-blue-500 bg-blue-50"
                          : variant.stock === 0
                            ? "border-slate-100 bg-slate-50 opacity-50 cursor-not-allowed"
                            : variant.stock < 5
                              ? "border-red-200 bg-red-50/30"
                              : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <p className="font-medium text-sm">{variant.name}</p>
                      <p
                        className={`text-xs ${variant.stock < 5 ? "text-red-500 font-medium" : "text-slate-500"}`}
                      >
                        Stock: {variant.stock}
                      </p>
                      <p className="text-sm font-semibold text-blue-600 mt-1">
                        {formatCurrency(variant.selling_price)}
                      </p>
                    </button>
                  ))}
              </div>
            </div>

            {selectedVariant && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-slate-200"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-16 text-center text-xl font-semibold">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(selectedVariant.stock, quantity + 1))
                    }
                    className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-slate-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            <Button
              onClick={handleAddToCart}
              disabled={!selectedVariant}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        total={getCartTotal()}
        onComplete={handleCheckout}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        transaction={lastTransaction}
        items={lastItems}
      />
    </div>
  );
}
