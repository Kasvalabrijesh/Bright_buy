import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package,
  DollarSign,
  Users,
  TrendingUp,
  ShoppingBag,
  Activity,
  Eye,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import Header from '@/components/Header';
import { CATEGORIES } from '@/data/products';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api, resolveImageUrl } from '@/lib/api';
import { toast } from 'sonner';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url?: string;
  category?: string;
  rating?: number;
  quantity?: number;
  in_stock?: boolean;
  is_visible?: boolean;
  created_at?: string;
}

interface Order {
  id: number;
  user_id: number;
  total: number;
  status: string;
  payment_status?: string;
  delivery_status?: string;
  payment_method?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_zip?: string;
  shipping_phone?: string;
  created_at: string;
  items: OrderItem[];
  user?: {
    name: string;
    email: string;
  };
}

interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  product_price: number;
  quantity: number;
}

const Admin = () => {
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalProducts: 0,
    avgOrderValue: 0,
  });
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleteOrderDialogOpen, setIsDeleteOrderDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProductId, setDeletingProductId] = useState<number | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<number | null>(null);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    description: '',
    stock: '',
    image_url: '',
    category: '',
    rating: '',
    in_stock: true,
    is_visible: true,
  });

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }

    if (!isAdmin) {
      navigate('/');
      toast.error('Access denied. Admin privileges required.');
      return;
    }

    loadData();
  }, [isAdmin, navigate, user]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Always load products, even if orders/users are unauthorized
      const productsData = await api.getProducts();
      setProducts(productsData);

      let ordersData: Order[] = [];
      let usersData: any[] = [];

      try {
        ordersData = await api.getOrders();
        setOrders(ordersData);
      } catch (e: any) {
        setOrders([]);
        if (e?.message) {
          toast.warning('Orders unavailable (are you logged in as admin?)');
        }
      }

      try {
        usersData = await api.getAllUsers();
        setUsers(usersData);
      } catch (e: any) {
        setUsers([]);
        if (e?.message) {
          toast.warning('Users unavailable (admin access required)');
        }
      }

      const totalSales = ordersData.reduce((sum: number, order: Order) => sum + order.total, 0);
      const avgOrderValue = ordersData.length > 0 ? totalSales / ordersData.length : 0;

      setStats({
        totalSales,
        totalOrders: ordersData.length,
        totalUsers: usersData.length,
        totalProducts: productsData.length,
        avgOrderValue,
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      price: '',
      description: '',
      stock: '',
      image_url: '',
      category: '',
      rating: '',
      in_stock: true,
      is_visible: true,
    });
    setIsProductDialogOpen(true);
  };

  

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      price: product.price.toString(),
      description: product.description || '',
      stock: product.stock.toString(),
      image_url: product.image_url || '',
      category: product.category || '',
      rating: (product.rating ?? 0).toString(),
      in_stock: product.in_stock ?? true,
      is_visible: product.is_visible ?? true,
    });
    setIsProductDialogOpen(true);
  };

  const handleDeleteProduct = (productId: number) => {
    setDeletingProductId(productId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (deletingProductId) {
      try {
        await api.deleteProduct(deletingProductId);
        toast.success('Product deleted successfully');
        await loadData(); // Reload data from database
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete product');
      }
    }
    setIsDeleteDialogOpen(false);
    setDeletingProductId(null);
  };

  const handleSaveProduct = async () => {
    if (!productForm.name || !productForm.price || !productForm.stock) {
      toast.error('Please fill in all required fields (name, price, stock)');
      return;
    }

    try {
      const payload: any = {
        name: productForm.name,
        price: productForm.price,
        description: productForm.description,
        stock: productForm.stock,
        category: productForm.category || undefined,
        rating: productForm.rating || undefined,
        in_stock: productForm.in_stock,
        is_visible: productForm.is_visible,
        image_url: productForm.image_url || undefined,
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        toast.success('Product updated successfully');
      } else {
        await api.createProduct(payload);
        toast.success('Product created successfully');
      }
      setIsProductDialogOpen(false);
      setEditingProduct(null);
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save product');
    }
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsOrderDialogOpen(true);
  };

  const handleUpdateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated successfully');
      await loadData(); // Reload data from database
      
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update order status');
    }
  };

  const handleDeleteOrder = (orderId: number) => {
    setDeletingOrderId(orderId);
    setIsDeleteOrderDialogOpen(true);
  };

  const confirmDeleteOrder = async () => {
    if (deletingOrderId) {
      try {
        await api.deleteOrder(deletingOrderId);
        toast.success('Order deleted successfully');
        await loadData(); // Reload data from database
        
        // Close order dialog if the deleted order was being viewed
        if (selectedOrder && selectedOrder.id === deletingOrderId) {
          setIsOrderDialogOpen(false);
          setSelectedOrder(null);
        }
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete order');
      }
    }
    setIsDeleteOrderDialogOpen(false);
    setDeletingOrderId(null);
  };

  if (!user || !isAdmin) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          onAuthClick={() => {}}
          onCartClick={() => {}}
          onNotificationClick={() => {}}
          onSearch={() => {}}
        />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Loading admin dashboard...</div>
        </div>
      </div>
    );
  }

  // Find user name for orders
  const getUserName = (userId: number) => {
    const user = users.find(u => u.id === userId);
    return user?.name || user?.email || 'Unknown User';
  };

  // Process data for charts
  const getSalesTrendData = () => {
    const dailySales = orders.reduce((acc, order) => {
      const date = new Date(order.created_at).toLocaleDateString();
      acc[date] = (acc[date] || 0) + order.total;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(dailySales)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .slice(-7) // Last 7 days
      .map(([date, sales]) => ({
        date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sales: sales,
      }));
  };

  const getOrderStatusData = () => {
    const statusCounts = orders.reduce((acc, order) => {
      const s = order.delivery_status || order.status || 'Processing';
      acc[s] = (acc[s] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status,
      value: count,
    }));
  };

  const getTopProductsData = () => {
    const productSales = orders.reduce((acc, order) => {
      order.items.forEach(item => {
        acc[item.product_name] = (acc[item.product_name] || 0) + item.quantity;
      });
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(productSales)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5) // Top 5 products
      .map(([name, quantity]) => ({
        name: name.length > 20 ? name.substring(0, 20) + '...' : name,
        quantity: quantity,
      }));
  };

  const getMonthlyRevenueData = () => {
    const monthlyRevenue = orders.reduce((acc, order) => {
      const month = new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      acc[month] = (acc[month] || 0) + order.total;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(monthlyRevenue)
      .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
      .slice(-6) // Last 6 months
      .map(([month, revenue]) => ({
        month,
        revenue: revenue,
      }));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header
        onAuthClick={() => {}}
        onCartClick={() => {}}
        onNotificationClick={() => {}}
        onSearch={() => {}}
      />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your store today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="hover-scale">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-5 w-5 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">
                ${stats.totalSales.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                From {stats.totalOrders} orders
              </p>
            </CardContent>
          </Card>

          <Card className="hover-scale">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Orders</CardTitle>
              <ShoppingBag className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalOrders}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total orders received
              </p>
            </CardContent>
          </Card>

          <Card className="hover-scale">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Customers</CardTitle>
              <Users className="h-5 w-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Registered users
              </p>
            </CardContent>
          </Card>

          <Card className="hover-scale">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
              <Activity className="h-5 w-5 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                ${stats.avgOrderValue.toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Average per order
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Sales Trend Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Sales Trend (Last 7 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                className="h-64"
                config={{
                  sales: { label: 'Sales', color: '#10b981' },
                }}
              >
                <LineChart data={getSalesTrendData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value}`, 'Sales']} />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: '#10b981' }}
                  />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Order Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Status Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                className="h-64"
                config={{
                  pending: { label: 'Pending', color: '#f59e0b' },
                  processing: { label: 'Processing', color: '#3b82f6' },
                  shipped: { label: 'Shipped', color: '#10b981' },
                  delivered: { label: 'Delivered', color: '#22c55e' },
                }}
              >
                <PieChart>
                  <Pie
                    data={getOrderStatusData()}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {getOrderStatusData().map((entry, index) => {
                      const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];
                      return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                    })}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Products and Monthly Revenue */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top 5 Products by Quantity Sold
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                className="h-64"
                config={{
                  quantity: { label: 'Quantity', color: '#3b82f6' },
                }}
              >
                <BarChart data={getTopProductsData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="quantity" fill="#3b82f6" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Monthly Revenue */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Monthly Revenue (Last 6 Months)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                className="h-64"
                config={{
                  revenue: { label: 'Revenue', color: '#10b981' },
                }}
              >
                <BarChart data={getMonthlyRevenueData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#10b981" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Product Management */}
        <Card className="mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Product Management
            </CardTitle>
            <Button onClick={handleAddProduct} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </CardHeader>
          <CardContent>
            {products.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No products yet</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Image</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">#{product.id}</TableCell>
                        <TableCell>
                          {product.image_url ? (
                            <img 
                              src={resolveImageUrl(product.image_url)} 
                              alt={product.name}
                              className="w-12 h-12 object-cover rounded border"
                            />
                          ) : (
                            <div className="w-12 h-12 bg-gray-200 rounded border flex items-center justify-center">
                              <Package className="h-6 w-6 text-gray-400" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {product.description || 'N/A'}
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${product.price.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={product.stock > 0 ? 'default' : 'destructive'}>
                            {product.stock} units
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditProduct(product)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Order Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No orders yet</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Delivery Status</TableHead>
                    <TableHead>Payment Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono">#{order.id}</TableCell>
                        <TableCell>{getUserName(order.user_id)}</TableCell>
                        <TableCell>
                          {new Date(order.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-semibold">
                          ${order.total.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <select
                            value={order.delivery_status || order.status || 'Processing'}
                            onChange={(e) => api.updateOrderDeliveryStatus(order.id, e.target.value).then(loadData).catch((err:any)=>toast.error(err.message||'Failed'))}
                            className="px-2 py-1 rounded border border-input bg-background text-sm"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </TableCell>
                        <TableCell>
                          <select
                            value={order.payment_status || 'Pending'}
                            onChange={(e) => api.updateOrderPaymentStatus(order.id, e.target.value).then(loadData).catch((err:any)=>toast.error(err.message||'Failed'))}
                            className="px-2 py-1 rounded border border-input bg-background text-sm"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Paid">Paid</option>
                            <option value="Failed">Failed</option>
                            <option value="Refunded">Refunded</option>
                          </select>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewOrder(order)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteOrder(order.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Product Dialog */}
      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? 'Update product information below'
                : 'Fill in the details to add a new product'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={productForm.name}
                onChange={(e) =>
                  setProductForm({ ...productForm, name: e.target.value })
                }
                placeholder="Enter product name"
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="price">Price *</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={(e) =>
                    setProductForm({ ...productForm, price: e.target.value })
                  }
                  placeholder="0.00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="stock">Stock *</Label>
                <Input
                  id="stock"
                  type="number"
                  value={productForm.stock}
                  onChange={(e) =>
                    setProductForm({ ...productForm, stock: e.target.value })
                  }
                  placeholder="0"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="is_visible">Visibility</Label>
                <select
                  id="is_visible"
                  value={productForm.is_visible ? 'true' : 'false'}
                  onChange={(e) => setProductForm({ ...productForm, is_visible: e.target.value === 'true' })}
                  className="w-full px-3 py-2 rounded border border-input bg-background text-sm"
                >
                  <option value="true">Visible to users</option>
                  <option value="false">Hidden from users</option>
                </select>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-input bg-background text-sm"
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="rating">Rating</Label>
                <Input
                  id="rating"
                  type="number"
                  step="0.1"
                  value={productForm.rating}
                  onChange={(e) => setProductForm({ ...productForm, rating: e.target.value })}
                  placeholder="0.0"
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="in_stock">Stock Status</Label>
                <select
                  id="in_stock"
                  value={productForm.in_stock ? 'true' : 'false'}
                  onChange={(e) => setProductForm({ ...productForm, in_stock: e.target.value === 'true' })}
                  className="w-full px-3 py-2 rounded border border-input bg-background text-sm"
                >
                  <option value="true">In Stock</option>
                  <option value="false">Out of Stock</option>
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="is_visible">Visibility</Label>
                <select
                  id="is_visible"
                  value={productForm.is_visible ? 'true' : 'false'}
                  onChange={(e) => setProductForm({ ...productForm, is_visible: e.target.value === 'true' })}
                  className="w-full px-3 py-2 rounded border border-input bg-background text-sm"
                >
                  <option value="true">Visible to users</option>
                  <option value="false">Hidden from users</option>
                </select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={productForm.description}
                onChange={(e) =>
                  setProductForm({ ...productForm, description: e.target.value })
                }
                placeholder="Enter product description"
                rows={3}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="image_url">Image URL</Label>
              <Input
                id="image_url"
                type="url"
                value={productForm.image_url}
                onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                placeholder="https://example.com/image.jpg"
              />
              {productForm.image_url && (
                <div className="mt-2">
                  <img 
                    src={productForm.image_url} 
                    alt="Product preview" 
                    className="w-20 h-20 object-cover rounded border"
                  />
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsProductDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveProduct}>
              {editingProduct ? 'Update Product' : 'Add Product'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the product
              from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Order Details Dialog */}
      <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              Complete information about order #{selectedOrder?.id}
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {/* Order Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Order ID</Label>
                  <p className="font-mono font-semibold">#{selectedOrder.id}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Date</Label>
                  <p className="font-semibold">
                    {new Date(selectedOrder.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Customer</Label>
                  <p className="font-semibold">{getUserName(selectedOrder.user_id)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <select
                            value={selectedOrder.delivery_status || selectedOrder.status || 'Processing'}
                    onChange={(e) => api.updateOrderDeliveryStatus(selectedOrder.id, e.target.value).then(loadData)}
                    className="w-full px-3 py-2 rounded border border-input bg-background text-sm font-semibold"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <Label className="text-muted-foreground">Payment Status</Label>
                  <select
                    value={selectedOrder.payment_status || 'Pending'}
                    onChange={(e) => api.updateOrderPaymentStatus(selectedOrder.id, e.target.value).then(loadData)}
                    className="w-full px-3 py-2 rounded border border-input bg-background text-sm font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Failed">Failed</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
                {selectedOrder.shipping_address && (
                  <>
                    <div>
                      <Label className="text-muted-foreground">Shipping Address</Label>
                      <p className="font-semibold">{selectedOrder.shipping_address}</p>
                      <p className="text-sm text-muted-foreground">
                        {selectedOrder.shipping_city}, {selectedOrder.shipping_zip}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Phone</Label>
                      <p className="font-semibold">{selectedOrder.shipping_phone || 'N/A'}</p>
                    </div>
                  </>
                )}
              </div>

              {/* Items */}
              <div>
                <Label className="text-muted-foreground mb-3 block">Order Items</Label>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead className="text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {selectedOrder.items.map((item: OrderItem) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.product_name}</TableCell>
                        <TableCell>${item.product_price.toFixed(2)}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell className="text-right font-semibold">
                          ${(item.product_price * item.quantity).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Order Summary */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold">Total</span>
                  <span className="text-2xl font-bold text-primary">
                    ${selectedOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOrderDialogOpen(false)}>
              Close
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedOrder) {
                  handleDeleteOrder(selectedOrder.id);
                }
              }}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Order Confirmation Dialog */}
      <AlertDialog open={isDeleteOrderDialogOpen} onOpenChange={setIsDeleteOrderDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the order
              and all its items from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteOrder}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Admin;
