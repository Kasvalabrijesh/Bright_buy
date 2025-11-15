export const API_BASE_URL = 'http://localhost:5000/api';
export const API_ORIGIN = API_BASE_URL.replace(/\/?api$/, '');

export const resolveImageUrl = (u: string | undefined | null): string => {
  if (!u) return '';
  if (u.startsWith('/')) return `${API_ORIGIN}${u}`;
  return u;
};

export interface ApiError {
  message: string;
  status?: number;
}

async function fetchApi(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const userStr = localStorage.getItem('brightbuy_user');
  const user = userStr ? JSON.parse(userStr) : null;

  const isFormDataBody = options && options.body instanceof FormData;

  const headers: HeadersInit = {
    ...(isFormDataBody ? {} : { 'Content-Type': 'application/json' }),
    ...options.headers,
  };

  if (user?.id) {
    headers['X-User-Id'] = user.id.toString();
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error: any) {
    if (error.message) {
      throw error;
    }
    throw new Error('Network error. Please check your connection.');
  }
}

export const api = {
  // User endpoints
  register: (email: string, password: string, name: string, phone?: string, address?: string) =>
    fetchApi('/users/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, phone, address }),
    }),

  login: (email: string, password: string) =>
    fetchApi('/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getCurrentUser: () => fetchApi('/users/me'),

  updateProfile: (data: { name?: string; phone?: string; address?: string }) =>
    fetchApi('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  getAllUsers: () => fetchApi('/users'),

  updateUser: (userId: number, userData: any) =>
    fetchApi(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    }),

  deleteUser: (userId: number) =>
    fetchApi(`/users/${userId}`, {
      method: 'DELETE',
    }),

  // Order endpoints
  createOrder: (orderData: {
    items: any[];
    total: number;
    shipping: {
      address: string;
      city: string;
      zip: string;
      phone: string;
    };
    payment_method?: string;
    payment_status?: string;
    delivery_status?: string;
  }) =>
    fetchApi('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    }),

  getOrders: () => fetchApi('/orders'),

  getOrder: (orderId: number) => fetchApi(`/orders/${orderId}`),

  updateOrderStatus: (orderId: number, status: string) =>
    fetchApi(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),

  updateOrderDeliveryStatus: (orderId: number, delivery_status: string) =>
    fetchApi(`/orders/${orderId}/delivery_status`, {
      method: 'PUT',
      body: JSON.stringify({ delivery_status }),
    }),

  updateOrderPaymentStatus: (orderId: number, payment_status: string) =>
    fetchApi(`/orders/${orderId}/payment_status`, {
      method: 'PUT',
      body: JSON.stringify({ payment_status }),
    }),

  deleteOrder: (orderId: number) =>
    fetchApi(`/orders/${orderId}`, {
      method: 'DELETE',
    }),

  // Cart endpoints
  getCartItems: () => fetchApi('/cart/items'),
  addCartItem: (product_id: number, quantity: number = 1) =>
    fetchApi('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ product_id, quantity }),
    }),
  updateCartItem: (item_id: number, quantity: number) =>
    fetchApi(`/cart/items/${item_id}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),
  deleteCartItem: (item_id: number) =>
    fetchApi(`/cart/items/${item_id}`, {
      method: 'DELETE',
    }),

  // Notifications
  getNotifications: () => fetchApi('/notifications'),
  createNotification: (user_id: number, title: string, message: string, type?: string) =>
    fetchApi('/notifications', {
      method: 'POST',
      body: JSON.stringify({ user_id, title, message, type }),
    }),
  markNotificationRead: (notification_id: number) =>
    fetchApi(`/notifications/${notification_id}/read`, {
      method: 'PUT',
    }),
  deleteNotification: (notification_id: number) =>
    fetchApi(`/notifications/${notification_id}`, {
      method: 'DELETE',
    }),

  // Product endpoints
  getProducts: () => fetchApi('/products'),

  getProduct: (productId: number) => fetchApi(`/products/${productId}`),

  createProduct: (productData: any) => {
    const isFormData = productData instanceof FormData;
    return fetchApi('/products', {
      method: 'POST',
      body: isFormData ? productData : JSON.stringify(productData),
      headers: isFormData ? {} : { 'Content-Type': 'application/json' },
    });
  },

  updateProduct: (productId: number, productData: any) => {
    const isFormData = productData instanceof FormData;
    return fetchApi(`/products/${productId}`, {
      method: 'PUT',
      body: isFormData ? productData : JSON.stringify(productData),
      headers: isFormData ? {} : { 'Content-Type': 'application/json' },
    });
  },

  deleteProduct: (productId: number) =>
    fetchApi(`/products/${productId}`, {
      method: 'DELETE',
    }),

  // Product audit endpoints
  getProductAdditions: () => fetchApi('/products/audit/add'),
  getProductEdits: () => fetchApi('/products/audit/edit'),
  getProductDeletions: () => fetchApi('/products/audit/delete'),
  getAllProductAudits: () => fetchApi('/products/audit/all'),
};

