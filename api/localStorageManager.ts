import {
  adminShippingSettingsData,
  usersData,
  productsData,
  ordersData,
  reviewsData,
  tasksData,
  invoicesData,
  supportTicketsData,
  notificationsData,
  returnRequestsData,
  cancellationRequestsData,
} from '../data';

import type {
  AdminShippingSettings,
  User,
  Product,
  Order,
  Review,
  Task,
  Invoice,
  SupportTicket,
  Notification,
  ReturnRequest,
  CancellationRequest,
} from '../types';

const LOCAL_STORAGE_KEY = 'shgDukaanData';

export interface AppData {
  adminShippingSettings: AdminShippingSettings;
  users: User[];
  products: Product[];
  orders: Order[];
  reviews: Review[];
  tasks: Task[];
  invoices: Invoice[];
  supportTickets: SupportTicket[];
  notifications: Notification[];
  returnRequests: ReturnRequest[];
  cancellationRequests: CancellationRequest[];
}

export const initializeData = (): void => {
  if (!localStorage.getItem(LOCAL_STORAGE_KEY)) {
    const initialData: AppData = {
      adminShippingSettings: adminShippingSettingsData,
      users: usersData,
      products: productsData,
      orders: ordersData,
      reviews: reviewsData,
      tasks: tasksData,
      invoices: invoicesData,
      supportTickets: supportTicketsData,
      notifications: notificationsData,
      returnRequests: returnRequestsData,
      cancellationRequests: cancellationRequestsData,
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initialData));
  }
};

export const loadData = (): AppData => {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!data) {
    initializeData();
    // This recursive call ensures data is always returned
    return loadData();
  }
  return JSON.parse(data);
};

export const saveData = (data: AppData): void => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
};
