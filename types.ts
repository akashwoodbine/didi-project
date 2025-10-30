// Fix: Correctly define and export all types used in the application. This file previously contained data and a circular import.

export interface Payout {
  id: string;
  amount: number;
  date: string;
  status: 'Completed' | 'Processing';
}

export type UserRole = 'Customer' | 'Admin' | 'Seller';
export type SellerStatus = 'Approved' | 'Pending Approval' | 'Pending Info' | 'Rejected' | 'Suspended';
export type BusinessType = 'Sole Proprietorship' | 'Partnership' | 'Private Limited' | 'Other';

export interface UserAddress {
  name: string;
  // Fix: Add email to UserAddress to support guest checkout tracking.
  email: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  phone: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
  storeName?: string;
  businessAddress?: string;
  contactNumber?: string;
  businessType?: BusinessType;
  taxId?: string;
  termsAccepted?: boolean;
  sellerStatus?: SellerStatus;
  rejectionReason?: string;
  payouts?: Payout[];
  warehouseAddress?: string; // New
  address?: UserAddress;
}

export type ClothingDepartment = 'Men' | 'Women' | 'Kids';

export interface SizeChart {
  category: 'Men' | 'Women' | 'Kids' | 'Custom';
  fileUrl: string;
  fileName: string;
  file?: File; // For handling uploads on the frontend
}

export interface Product {
  id: number;
  name: string;
  description: string;
  seller: string;
  sellerId: number;
  price: number;
  oldPrice?: number;
  discount?: number;
  category: 'Fashion' | 'Handicraft' | 'Food & Beverages' | 'Home Decor' | 'Clothing';
  subcategory: string;
  imageUrls: string[];
  sizes: string[];
  stock: number;
  isAvailable: boolean;
  shippingInfo: string; // Kept for legacy, can be deprecated
  returnPolicy: string;
  warranty: string;
  technicalDetails: string;
  additionalInfo: string;
  offers?: string;
  freeDelivery: boolean;
  fastestDelivery: boolean;
  deliveryLocations: string[]; // Kept for legacy, can be deprecated
  status: 'Published' | 'Draft' | 'Archived';
  approved: boolean;
  lowStockThreshold: number;
  dateAdded: string;
  averageRating?: number;
  reviewCount?: number;
  hsnCode?: string;
  department?: ClothingDepartment;
  clothingCategory?: string;
  gender?: 'Boy' | 'Girl';
  ageGroup?: '0–2 years' | '3–5 years' | '6–10 years' | '11–14 years';
  sizeCharts?: SizeChart[];
  // New Shipping Fields
  shippingType?: 'Nationwide' | 'Zoned' | 'PinCode';
  allowedZones?: string[]; // Array of Zone IDs
  allowedPinCodes?: string[];
  dispatchTime?: string; // e.g., "Ships in 2-3 days"
  packagingInfo?: string;
}


export interface CartItem extends Product {
  quantity: number;
}

export interface OrderItem {
  productId: number;
  quantity: number;
  price: number; // Price at time of purchase
}

export interface Order {
  id: string;
  customer: string;
  customerId: number;
  date: string;
  items: OrderItem[];
  total: number;
  shippingCost: number;
  status: 'Shipped' | 'Delivered' | 'Processing' | 'Cancelled' | 'Return Requested' | 'Return Approved' | 'Item Returned' | 'Refunded';
  shippingAddress: string;
  estimatedDeliveryDate: string;
  // New Shipment Fields
  trackingId?: string;
  courierService?: string;
  // Fix: Add optional email to Order for guest checkout tracking.
  email?: string;
}

export interface Review {
  id: number;
  productId: number;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  assignedTo: string;
  relatedOrderId?: string;
  status: 'In Progress' | 'To Do' | 'Completed';
  dueDate: string;
}

export interface Invoice {
  id: string;
  orderId: string;
  customerName: string;
  issueDate: string;
  dueDate: string;
  totalAmount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface SupportTicketMessage {
    sender: 'Seller' | 'Admin';
    message: string;
    timestamp: string;
}

export interface SupportTicket {
  id: string;
  sellerId: number;
  subject: string;
  status: 'Resolved' | 'In Progress' | 'Open';
  createdDate: string;
  lastUpdated: string;
  messages: SupportTicketMessage[];
}

// New Shipping Management Types
export interface CourierService {
  id: string;
  name: string;
  active: boolean;
}

export interface ShippingZone {
  id: string;
  name: string;
  pinCodes: string[];
}

export interface AdminShippingSettings {
  freeShippingThreshold: number;
  flatRate: number;
  zones: ShippingZone[];
  couriers: CourierService[];
}

export interface Notification {
    id: number;
    userId: number;
    message: string;
    link?: string;
    read: boolean;
    createdAt: string;
}

// New Return/Cancellation Types
export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Received' | 'Refund Approved' | 'Refund Rejected';

export interface ReturnRequest {
    id: string;
    orderId: string;
    customerId: number;
    sellerId: number;
    productId: number;
    reason: string;
    comments?: string;
    status: RequestStatus;
    createdAt: string;
}

export interface CancellationRequest {
    id: string;
    orderId: string;
    customerId: number;
    sellerId: number; // To notify the correct seller
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    createdAt: string;
}