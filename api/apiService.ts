import { loadData, saveData } from './localStorageManager';
import type { Product, Order, User, Review, Task, Invoice, SupportTicket, ClothingDepartment, AdminShippingSettings, ShippingZone, CourierService, Notification, UserAddress, CartItem, ReturnRequest, CancellationRequest } from '../types';

const SIMULATED_DELAY = 500; // ms

// Helper to simulate network delay
const withDelay = <T>(data: T): Promise<T> => {
    return new Promise(resolve => {
        setTimeout(() => resolve(JSON.parse(JSON.stringify(data))), SIMULATED_DELAY);
    });
};

const createNotification = (userId: number, message: string, link?: string) => {
    const data = loadData();
    const newNotification: Notification = {
        id: Date.now() + Math.random(),
        userId,
        message,
        link,
        read: false,
        createdAt: new Date().toISOString(),
    };
    data.notifications.unshift(newNotification);
    saveData(data);
};

// --- AUTHENTICATION ---
export const apiLogin = (email: string, password: string, role: 'admin' | 'seller'): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const data = loadData();
            const user = data.users.find(u => 
                u.email.toLowerCase() === email.toLowerCase() &&
                u.role === (role === 'admin' ? 'Admin' : 'Seller')
            );
            
            if (!user) {
                return reject(new Error('Invalid email or password.'));
            }

            // Check password based on role to keep admin login separate
            const isPasswordCorrect = (user.role === 'Admin')
                ? user.password === password // Admin password is not hashed
                : user.password === `hashed_${password}`; // Seller password is "hashed"

            if (isPasswordCorrect) {
                resolve(JSON.parse(JSON.stringify(user)));
            } else {
                reject(new Error('Invalid email or password.'));
            }
        }, SIMULATED_DELAY);
    });
};

export const apiRegisterSeller = (registrationData: Omit<User, 'id' | 'role' | 'payouts' | 'sellerStatus'> & { termsAccepted: boolean }): Promise<User> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const data = loadData();
            
            const emailExists = data.users.some(user => 
                user.role === 'Seller' && user.email.toLowerCase() === registrationData.email.toLowerCase()
            );

            if (emailExists) {
                return reject(new Error('Email already registered. Please log in instead.'));
            }

            const newUser: User = {
                ...registrationData,
                password: `hashed_${registrationData.password}`,
                id: Date.now(),
                role: 'Seller',
                sellerStatus: 'Pending Info',
                payouts: [],
            };
            data.users.push(newUser);
            saveData(data);
            resolve(JSON.parse(JSON.stringify(newUser)));
        }, SIMULATED_DELAY);
    });
};


export const apiSubmitSellerDetails = (userId: number, detailedData: Pick<User, 'storeName' | 'businessAddress' | 'contactNumber' | 'businessType' | 'taxId'>): Promise<User> => {
     return new Promise((resolve, reject) => {
        const data = loadData();
        const userIndex = data.users.findIndex(u => u.id === userId);
        if (userIndex === -1) {
            return reject(new Error('User not found'));
        }
        const updatedUser: User = {
            ...data.users[userIndex],
            ...detailedData,
            sellerStatus: 'Pending Approval',
        };
        data.users[userIndex] = updatedUser;
        const admin = data.users.find(u => u.role === 'Admin');
        if (admin) {
            createNotification(admin.id, `New seller application from ${updatedUser.storeName} is awaiting approval.`, 'adminDashboard:users');
        }
        saveData(data);
        setTimeout(() => resolve(JSON.parse(JSON.stringify(updatedUser))), SIMULATED_DELAY);
    });
};


// --- PUBLIC-FACING APIS ---

export const apiFetchProducts = (category?: string, searchQuery?: string, department?: ClothingDepartment, clothingCategory?: string): Promise<Product[]> => {
    const data = loadData();
    let products = data.products.filter(p => p.status === 'Published' && p.approved);
    
    if (searchQuery && searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        products = products.filter(p =>
            p.name.toLowerCase().includes(query) ||
            p.description.toLowerCase().includes(query)
        );
    } else {
        if (department || clothingCategory) {
            products = products.filter(p => p.category === 'Fashion' || p.category === 'Clothing');
        } else if (category && category !== 'All Categories') {
            products = products.filter(p => p.category === category);
        }
        
        if (department) {
            products = products.filter(p => p.department === department);
        }
        if (clothingCategory) {
            products = products.filter(p => p.clothingCategory === clothingCategory);
        }
    }

    const productsWithReviews = products.map(product => {
        const productReviews = data.reviews.filter(r => r.productId === product.id);
        const reviewCount = productReviews.length;
        if (reviewCount === 0) {
            return { ...product, averageRating: 0, reviewCount: 0 };
        }
        const totalRating = productReviews.reduce((acc, r) => acc + r.rating, 0);
        const averageRating = totalRating / reviewCount;
        return { ...product, averageRating: parseFloat(averageRating.toFixed(1)), reviewCount };
    });
    return withDelay(productsWithReviews);
};

export const apiFetchProductById = (id: number): Promise<{ product: Product, reviews: Review[] }> => {
    return new Promise((resolve, reject) => {
        const data = loadData();
        const product = data.products.find(p => p.id === id);
        if (!product) {
            return reject(new Error('Product not found'));
        }
        const reviews = data.reviews.filter(r => r.productId === id);
        const reviewCount = reviews.length;
        const totalRating = reviews.reduce((acc, r) => acc + r.rating, 0);
        const averageRating = reviewCount > 0 ? parseFloat((totalRating / reviewCount).toFixed(1)) : 0;
        
        const productWithReviewData = { ...product, averageRating, reviewCount };
        
        setTimeout(() => resolve({ product: productWithReviewData, reviews }), SIMULATED_DELAY);
    });
};

export const apiAddReview = (newReviewData: { productId: number; rating: number; comment: string; userName: string; }): Promise<Review> => {
    const data = loadData();
    const newReview: Review = {
        id: Date.now(),
        ...newReviewData,
        date: new Date().toISOString().split('T')[0],
    };
    data.reviews.unshift(newReview);
    saveData(data);
    return withDelay(newReview);
};

export const apiTrackOrder = (orderId: string, email: string): Promise<{ order: Order, products: Product[] }> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const data = loadData();
            const order = data.orders.find(o => o.id.toLowerCase() === orderId.toLowerCase() && o.email?.toLowerCase() === email.toLowerCase());

            if (!order) {
                return reject(new Error("Order not found. Please check your Order ID and email."));
            }
            
            const orderProducts = order.items.map(item => {
                return data.products.find(p => p.id === item.productId)!;
            }).filter(Boolean);

            if (orderProducts.length !== order.items.length) {
                 return reject(new Error("Could not retrieve all product details for this order."));
            }

            resolve({ order, products: orderProducts });

        }, SIMULATED_DELAY);
    });
};


// --- CHECKOUT & ORDER ---

const isPinCodeServiceable = (pinCode: string, product: Product, adminSettings: AdminShippingSettings): boolean => {
    if (product.shippingType === 'Nationwide') return true;

    if (product.shippingType === 'PinCode' && product.allowedPinCodes) {
        return product.allowedPinCodes.includes(pinCode);
    }

    if (product.shippingType === 'Zoned' && product.allowedZones) {
        return adminSettings.zones.some(zone => 
            product.allowedZones!.includes(zone.id) && zone.pinCodes.includes(pinCode)
        );
    }
    return false;
};

export const apiCreateOrder = (userId: number | null, cartItems: CartItem[], shippingAddress: UserAddress): Promise<Order> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const data = loadData();
            
            const customerName = shippingAddress.name;
            const customerId = 0; // Guest checkout

            for (const item of cartItems) {
                const product = data.products.find(p => p.id === item.id);
                if (!product) {
                    return reject(new Error(`Product ${item.name} not found.`));
                }
                if (!isPinCodeServiceable(shippingAddress.pinCode, product, data.adminShippingSettings)) {
                    return reject(new Error(`Sorry, "${product.name}" cannot be shipped to pin code ${shippingAddress.pinCode}.`));
                }
                 if (product.stock < item.quantity) {
                    return reject(new Error(`Not enough stock for "${product.name}". Only ${product.stock} available.`));
                }
            }

            const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
            const shippingCost = subtotal >= data.adminShippingSettings.freeShippingThreshold ? 0 : data.adminShippingSettings.flatRate;
            
            const newOrder: Order = {
                id: `ORD${Date.now()}`,
                customer: customerName,
                customerId: customerId,
                date: new Date().toISOString().split('T')[0],
                items: cartItems.map(item => ({ productId: item.id, quantity: item.quantity, price: item.price })),
                total: subtotal,
                shippingCost,
                status: 'Processing',
                shippingAddress: `${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pinCode}`,
                estimatedDeliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                email: shippingAddress.email,
            };
            data.orders.unshift(newOrder);

            const sellerIdsNotified = new Set<number>();
            cartItems.forEach(item => {
                const productIndex = data.products.findIndex(p => p.id === item.id);
                if (productIndex > -1) {
                    data.products[productIndex].stock -= item.quantity;
                    const sellerId = data.products[productIndex].sellerId;
                    if (!sellerIdsNotified.has(sellerId)) {
                        createNotification(sellerId, `You have a new order! Order ID: ${newOrder.id}`, 'sellerDashboard:deliveries');
                        sellerIdsNotified.add(sellerId);
                    }
                }
            });
            
            saveData(data);
            resolve(JSON.parse(JSON.stringify(newOrder)));
        }, SIMULATED_DELAY);
    });
};

// --- NOTIFICATIONS ---
export const apiFetchNotifications = (userId: number): Promise<Notification[]> => {
    const data = loadData();
    const userNotifications = data.notifications.filter(n => n.userId === userId);
    return withDelay(userNotifications);
};

export const apiMarkNotificationsAsRead = (userId: number): Promise<Notification[]> => {
    const data = loadData();
    data.notifications.forEach(n => {
        if (n.userId === userId && !n.read) {
            n.read = true;
        }
    });
    saveData(data);
    const userNotifications = data.notifications.filter(n => n.userId === userId);
    return withDelay(userNotifications);
};

// --- INTERNAL DATA APIS ---
export const apiGetAllProducts = (): Promise<Product[]> => {
    const data = loadData();
    return withDelay(data.products);
}

export const apiGetAllUsers = (): Promise<User[]> => {
    const data = loadData();
    return withDelay(data.users);
}

// --- ADMIN APIS ---

export const apiAdminFetchAllData = (): Promise<{ products: Product[], orders: Order[], users: User[], tasks: Task[], invoices: Invoice[] }> => {
    const data = loadData();
    return withDelay({
        products: data.products,
        orders: data.orders,
        users: data.users,
        tasks: data.tasks,
        invoices: data.invoices
    });
};

export const apiAdminUpdateProduct = (product: Product): Promise<Product> => {
    const data = loadData();
    const index = data.products.findIndex(p => p.id === product.id);
    const oldProduct = index > -1 ? { ...data.products[index] } : null;

    if (index > -1) {
        if (product.approved && !oldProduct?.approved) {
             createNotification(product.sellerId, `Congratulations! Your product "${product.name}" has been approved.`, 'sellerDashboard:products');
        }
        if (product.approved) {
            product.status = 'Published';
        }
        data.products[index] = product;
        saveData(data);
    }
    return withDelay(product);
};

export const apiAdminAddProduct = (productData: Partial<Product>): Promise<Product> => {
     const data = loadData();
     const newProduct: Product = { ...productData, id: Date.now() } as Product;
     data.products.push(newProduct);
     saveData(data);
     return withDelay(newProduct);
};

export const apiAdminDeleteProduct = (id: number): Promise<{ success: boolean }> => {
    const data = loadData();
    data.products = data.products.filter(p => p.id !== id);
    saveData(data);
    return withDelay({ success: true });
};

export const apiAdminUpdateUser = (user: User): Promise<User> => {
    const data = loadData();
    const index = data.users.findIndex(u => u.id === user.id);
    if (index > -1) {
        data.users[index] = user;
        saveData(data);
    }
    return withDelay(user);
};

export const apiAdminUpdateOrderStatus = (orderId: string, status: Order['status']): Promise<Order> => {
    const data = loadData();
    const order = data.orders.find(o => o.id === orderId);
    if (order) {
        order.status = status;
        saveData(data);
    }
    return withDelay(order!);
};

export const apiAdminFetchShippingSettings = (): Promise<AdminShippingSettings> => {
    const data = loadData();
    return withDelay(data.adminShippingSettings);
};
export const apiAdminUpdateShippingSettings = (settings: AdminShippingSettings): Promise<AdminShippingSettings> => {
    const data = loadData();
    data.adminShippingSettings = settings;
    saveData(data);
    return withDelay(data.adminShippingSettings);
};

// --- SELLER APIS ---
export const apiSellerFetchDashboardData = (sellerId: number): Promise<{ products: Product[], orders: Order[], reviews: Review[], supportTickets: SupportTicket[] }> => {
    const data = loadData();
    const sellerProducts = data.products.filter(p => p.sellerId === sellerId);
    const sellerProductIds = sellerProducts.map(p => p.id);
    
    const sellerOrders = data.orders.filter(order =>
        order.items.some(item => sellerProductIds.includes(item.productId))
    );
    
    const sellerReviews = data.reviews.filter(review => sellerProductIds.includes(review.productId));
    const sellerSupportTickets = data.supportTickets.filter(t => t.sellerId === sellerId);

    return withDelay({ products: sellerProducts, orders: sellerOrders, reviews: sellerReviews, supportTickets: sellerSupportTickets });
};

export const apiSellerUpdateProduct = (product: Product): Promise<Product> => {
    const data = loadData();
    product.approved = false;
    product.status = 'Draft';
    const index = data.products.findIndex(p => p.id === product.id);
    if (index > -1) {
        data.products[index] = product;
        const admin = data.users.find(u => u.role === 'Admin');
        if(admin) createNotification(admin.id, `Product "${product.name}" was updated and is awaiting re-approval.`, 'adminDashboard:products');
        saveData(data);
    }
    return withDelay(product);
};

export const apiSellerAddProduct = (productData: Partial<Product>): Promise<Product> => {
    const data = loadData();
    const newProduct: Product = { ...productData, id: Date.now(), approved: false, status: 'Draft' } as Product;
    data.products.push(newProduct);
    const admin = data.users.find(u => u.role === 'Admin');
    if(admin) createNotification(admin.id, `New product "${newProduct.name}" from ${newProduct.seller} is awaiting approval.`, 'adminDashboard:products');
    saveData(data);
    return withDelay(newProduct);
};

export const apiSellerDeleteProduct = (id: number): Promise<{ success: boolean }> => {
    const data = loadData();
    data.products = data.products.filter(p => p.id !== id);
    saveData(data);
    return withDelay({ success: true });
};

export const apiSellerUpdateProfile = (userId: number, profileData: Partial<User>): Promise<User> => {
    const data = loadData();
    const index = data.users.findIndex(u => u.id === userId && u.role === 'Seller');
    if (index > -1) {
        data.users[index] = { ...data.users[index], ...profileData };
        saveData(data);
        return withDelay(data.users[index]);
    }
    return Promise.reject(new Error("Seller not found"));
};

export const apiSellerFetchShippingOptions = (): Promise<{ zones: ShippingZone[], couriers: CourierService[] }> => {
    const data = loadData();
    return withDelay({
        zones: data.adminShippingSettings.zones,
        couriers: data.adminShippingSettings.couriers.filter(c => c.active),
    });
};

export const apiSellerUpdateOrderShipment = (orderId: string, trackingId: string, courierService: string): Promise<Order> => {
    const data = loadData();
    const index = data.orders.findIndex(o => o.id === orderId);
    if (index > -1) {
        const order = data.orders[index];
        order.status = 'Shipped';
        order.trackingId = trackingId;
        order.courierService = courierService;
        // Assuming guest checkouts don't get notifications this way for now
        // A real system would use the stored email.
        saveData(data);
        return withDelay(order);
    }
    return Promise.reject(new Error("Order not found"));
};

export const apiSellerUpdateOrderStatus = (orderId: string, status: Order['status']): Promise<Order> => {
    const data = loadData();
    const index = data.orders.findIndex(o => o.id === orderId);
    if (index > -1) {
        const order = data.orders[index];
        order.status = status;
        // A real system would notify via email for guests
        saveData(data);
        return withDelay(order);
    }
    return Promise.reject(new Error("Order not found"));
};

// --- CUSTOMER DASHBOARD APIS ---
export const apiCustomerFetchOrders = (customerId: number): Promise<Order[]> => {
    const data = loadData();
    const customerOrders = data.orders.filter(o => o.customerId === customerId);
    return withDelay(customerOrders);
};

// --- RETURNS & CANCELLATIONS APIS ---
export const apiRequestCancellation = (orderId: string, reason: string): Promise<CancellationRequest> => {
    const data = loadData();
    const order = data.orders.find(o => o.id === orderId);
    if (!order || order.status !== 'Processing') {
        return Promise.reject(new Error("This order cannot be cancelled."));
    }
    const sellerId = data.products.find(p => p.id === order.items[0].productId)?.sellerId;
    if (!sellerId) {
        return Promise.reject(new Error("Could not find seller for this order."));
    }
    const newRequest: CancellationRequest = {
        id: `CAN${Date.now()}`, orderId, customerId: order.customerId, sellerId,
        reason, status: 'Pending', createdAt: new Date().toISOString()
    };
    data.cancellationRequests.push(newRequest);
    createNotification(sellerId, `New cancellation request for order ${orderId}.`, 'sellerDashboard:returns');
    saveData(data);
    return withDelay(newRequest);
};

export const apiRequestReturn = (orderId: string, productId: number, reason: string, comments: string): Promise<ReturnRequest> => {
    const data = loadData();
    const order = data.orders.find(o => o.id === orderId);
    const product = data.products.find(p => p.id === productId);
    if (!order || !product || order.status !== 'Delivered') {
        return Promise.reject(new Error("This item is not eligible for return."));
    }
    const newRequest: ReturnRequest = {
        id: `RET${Date.now()}`, orderId, productId, customerId: order.customerId, sellerId: product.sellerId,
        reason, comments, status: 'Pending', createdAt: new Date().toISOString()
    };
    data.returnRequests.push(newRequest);
    createNotification(product.sellerId, `New return request for product "${product.name}" from order ${orderId}.`, 'sellerDashboard:returns');
    saveData(data);
    return withDelay(newRequest);
};

export const apiSellerFetchRequests = (sellerId: number): Promise<{ returns: ReturnRequest[], cancellations: CancellationRequest[] }> => {
    const data = loadData();
    const returns = data.returnRequests.filter(r => r.sellerId === sellerId);
    const cancellations = data.cancellationRequests.filter(c => c.sellerId === sellerId);
    return withDelay({ returns, cancellations });
};

export const apiSellerUpdateRequestStatus = (requestId: string, newStatus: 'Approved' | 'Rejected' | 'Received'): Promise<ReturnRequest | CancellationRequest> => {
    const data = loadData();
    const isReturn = requestId.startsWith('RET');
    const requestList = isReturn ? data.returnRequests : data.cancellationRequests;
    const requestIndex = requestList.findIndex(r => r.id === requestId);
    if (requestIndex === -1) {
        return Promise.reject(new Error("Request not found"));
    }
    const request = requestList[requestIndex];
    (request.status as any) = newStatus;
    const { orderId } = request;
    
    // Guest users don't have notifications, so no alert for them.
    
    if (newStatus === 'Received') {
        const admin = data.users.find(u => u.role === 'Admin');
        if (admin) {
            createNotification(admin.id, `Seller has received returned item for request ${requestId}. Please process the refund.`, 'adminDashboard:returns');
        }
    }
    if (!isReturn && newStatus === 'Approved') {
        const order = data.orders.find(o => o.id === orderId);
        if(order) order.status = 'Cancelled';
    }

    saveData(data);
    return withDelay(request as any);
};

export const apiAdminFetchAllRequests = (): Promise<{ returns: ReturnRequest[], cancellations: CancellationRequest[] }> => {
    const data = loadData();
    return withDelay({ returns: data.returnRequests, cancellations: data.cancellationRequests });
};

export const apiAdminProcessRefund = (requestId: string, newStatus: 'Refund Approved' | 'Refund Rejected'): Promise<ReturnRequest> => {
    const data = loadData();
    const requestIndex = data.returnRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) {
        return Promise.reject(new Error("Return request not found."));
    }
    const request = data.returnRequests[requestIndex];
    request.status = newStatus;

    // A real system would notify guests via email.
    
    createNotification(request.sellerId, `Refund for request ${requestId} has been ${newStatus === 'Refund Approved' ? 'approved' : 'rejected'} by the admin.`);
    if (newStatus === 'Refund Approved') {
        const order = data.orders.find(o => o.id === request.orderId);
        if(order) order.status = 'Refunded';
    }
    saveData(data);
    return withDelay(request);
};