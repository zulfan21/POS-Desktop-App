import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  Image as ImageIcon,
  X,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useData } from "@/context/DataContext";
import type { Product } from "@/types";
import { toast } from "sonner";

interface ProductFormData {
  id?: number;
  name: string;
  category: string;
  image_path?: string;
  variants: {
    id?: number;
    name: string;
    cost_price: number | string;
    selling_price: number | string;
    stock: number | string;
  }[];
}

const initialFormData: ProductFormData = {
  name: "",
  category: "",
  variants: [{ name: "", cost_price: "", selling_price: "", stock: "" }],
};

export function ProductsPage() {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductVariants,
    getLowStockVariants,
  } = useData();
  const categories = [...new Set(products.map((p) => p.category))];
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);

  const lowStockVariants = getLowStockVariants();

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleAddVariant = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        { name: "", cost_price: 0, selling_price: 0, stock: 0 },
      ],
    });
  };

  const handleRemoveVariant = (index: number) => {
    if (formData.variants.length > 1) {
      setFormData({
        ...formData,
        variants: formData.variants.filter((_, i) => i !== index),
      });
    }
  };

  const handleVariantChange = (index: number, field: string, value: any) => {
    const newVariants = [...formData.variants];
    newVariants[index] = { ...newVariants[index], [field]: value };
    setFormData({ ...formData, variants: newVariants });
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.category) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (
      formData.variants.some((v) => !v.name || Number(v.selling_price) <= 0)
    ) {
      toast.error("Please fill in all variant fields correctly");
      return;
    }

    let imagePath = formData.image_path;

    if (selectedImage) {
      const fileName = `${Date.now()}_${selectedImage.name}`;
      const arrayBuffer = await selectedImage.arrayBuffer();
      const result = await window.electronAPI.image.save({
        fileName,
        buffer: Array.from(new Uint8Array(arrayBuffer)),
      });
      if (result.success) {
        imagePath = result.path;
      }
    }

    const productData = {
      product: {
        id: formData.id || Date.now(),
        name: formData.name,
        category: formData.category,
        image_path: imagePath,
      },
      variants: formData.variants.map((v) => ({
        id: v.id || Date.now() + Math.random(),
        product_id: formData.id || Date.now(),
        name: v.name,
        cost_price: Number(v.cost_price),
        selling_price: Number(v.selling_price),
        stock: Number(v.stock),
      })),
    };

    try {
      if (isEditing && formData.id) {
        await window.electronAPI.db.updateProduct(productData);
        updateProduct(productData.product, productData.variants);
        toast.success("Product updated successfully");
      } else {
        const result = await window.electronAPI.db.addProduct(productData);
        addProduct(result.product, result.variants);
        toast.success("Product added successfully");
      }
      setIsModalOpen(false);
      setFormData(initialFormData);
      setSelectedImage(null);
    } catch (error) {
      toast.error("Failed to save product");
    }
  };

  const handleEdit = (product: Product) => {
    const productVariants = getProductVariants(product.id);
    setFormData({
      id: product.id,
      name: product.name,
      category: product.category,
      image_path: product.image_path,
      variants: productVariants.map((v) => ({
        id: v.id,
        name: v.name,
        cost_price: v.cost_price,
        selling_price: v.selling_price,
        stock: v.stock,
      })),
    });
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDelete = async (productId: number) => {
    if (confirm("Are you sure you want to delete this product?")) {
      try {
        await window.electronAPI.db.deleteProduct(productId);
        deleteProduct(productId);
        toast.success("Product deleted successfully");
      } catch (error) {
        toast.error("Failed to delete product");
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Get total stock for a product
  const getTotalStock = (productId: number) => {
    return getProductVariants(productId).reduce((sum, v) => sum + v.stock, 0);
  };

  // Check if product has low stock
  const hasLowStock = (productId: number) => {
    return getProductVariants(productId).some((v) => v.stock < 5);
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
            <div>
              <p className="text-red-800 font-medium">Low Stock Alert</p>
              <p className="text-red-600 text-sm">
                {lowStockVariants.length} variant(s) have stock less than 5
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button
          onClick={() => {
            setIsEditing(false);
            setFormData(initialFormData);
            setSelectedImage(null);
            setIsModalOpen(true);
          }}
          className="bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>
      </div>

      {/* Products Table */}
      <Card className="border-0 shadow-lg shadow-slate-200/50 overflow-hidden">
        <ScrollArea className="h-[calc(100vh-280px)]">
          <table className="w-full">
            <thead className="bg-slate-50 sticky top-0 z-10">
              <tr className="border-b border-slate-200">
                <th className="text-left py-4 px-6 font-semibold text-slate-700">
                  Product Name
                </th>
                <th className="text-left py-4 px-6 font-semibold text-slate-700">
                  Category
                </th>
                <th className="text-right py-4 px-6 font-semibold text-slate-700">
                  Cost Price
                </th>
                <th className="text-right py-4 px-6 font-semibold text-slate-700">
                  Selling Price
                </th>
                <th className="text-right py-4 px-6 font-semibold text-slate-700">
                  Stock
                </th>
                <th className="text-center py-4 px-6 font-semibold text-slate-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredProducts.map((product) => {
                  const productVariants = getProductVariants(product.id);
                  const totalStock = getTotalStock(product.id);
                  const isLowStock = hasLowStock(product.id);

                  return (
                    <motion.tr
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${
                        isLowStock ? "bg-red-50/30" : ""
                      }`}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                            {product.image_path ? (
                              <img
                                src={`file://${product.image_path}`}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Package className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {productVariants.length} variant(s)
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <Badge variant="secondary" className="font-normal">
                          {product.category}
                        </Badge>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex flex-col items-end text-sm space-y-1">
                          {productVariants.map((v) => (
                            <div key={v.id} className="flex items-center gap-2">
                              <span className="text-slate-500 text-xs">
                                {v.name}
                              </span>
                              <span className="text-slate-600">
                                {formatCurrency(v.cost_price)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex flex-col items-end text-sm space-y-1">
                          {productVariants.map((v) => (
                            <div key={v.id} className="flex items-center gap-2">
                              <span className="text-slate-500 text-xs">
                                {v.name}
                              </span>
                              <span className="font-medium text-blue-600">
                                {formatCurrency(v.selling_price)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <Badge
                          variant={
                            totalStock > 10
                              ? "default"
                              : isLowStock
                                ? "destructive"
                                : "secondary"
                          }
                          className="font-normal"
                        >
                          {isLowStock ? `Low: ${totalStock}` : totalStock}
                        </Badge>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-blue-100 hover:text-blue-600 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center hover:bg-red-100 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No products found</p>
                    <p className="text-sm">Add a new product to get started</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </ScrollArea>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>
              {isEditing ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[70vh]">
            <div className="space-y-6 p-1">
              {/* Basic Info */}
              <div className="space-y-4">
                <div>
                  <Label>Product Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter product name"
                  />
                </div>
                <div>
                  <Label>Category *</Label>
                  <Input
                    list="category-list"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    placeholder="Select or type category"
                  />

                  <datalist id="category-list">
                    {categories.map((cat, index) => (
                      <option key={index} value={cat} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <Label>Product Image</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
                      {selectedImage ? (
                        <img
                          src={URL.createObjectURL(selectedImage)}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : formData.image_path ? (
                        <img
                          src={`file://${formData.image_path}`}
                          alt="Product"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                    <div className="flex-1">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="cursor-pointer"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        Supported: JPG, PNG, GIF
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Variants */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Variants *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddVariant}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Variant
                  </Button>
                </div>
                {formData.variants.map((variant, index) => (
                  <div
                    key={index}
                    className="bg-slate-50 rounded-lg p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-700">
                        Variant {index + 1}
                      </span>
                      {formData.variants.length > 1 && (
                        <button
                          onClick={() => handleRemoveVariant(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs">Name</Label>
                        <Input
                          value={variant.name}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "cost_price",
                              e.target.value,
                            )
                          }
                          placeholder="e.g., Size M"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Stock</Label>
                        <Input
                          type="number"
                          value={variant.stock || ''}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "stock",
                              e.target.value,
                            )
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Cost Price (Modal)</Label>
                        <Input
                          type="number"
                          value={variant.cost_price || ''}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "cost_price",
                              e.target.value,
                            )
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Selling Price (Jual)</Label>
                        <Input
                          type="number"
                          value={variant.selling_price || ''}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "selling_price",
                              e.target.value,
                            )
                          }
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                onClick={handleSubmit}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isEditing ? "Update Product" : "Add Product"}
              </Button>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
