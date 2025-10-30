import React, { useState, useEffect } from 'react';
import ProductManagement from './ProductManagement';
import OrderManagement from './OrderManagement';
import UserManagement from './UserManagement';
import TaskManagement from './TaskManagement';
import InvoiceManagement from './InvoiceManagement';
import InventoryManagement from './InventoryManagement';
import ShippingManagement from './ShippingManagement';
import ReturnsManagement from './ReturnsManagement'; // New
import { ProductIcon, OrderIcon, UserAdminIcon, TaskIcon, InvoiceIcon, StockIcon, DeliveryIcon, ReviewsIcon } from '../icons/Icons';
import type { Product, Order, User, Task, Invoice } from '../../types';
import { apiAdminFetchAllData } from '../../api/apiService';
import LoadingSpinner from '../LoadingSpinner';

const AdminDashboard: React.FC<{ initialPage?: string }> = ({ initialPage }) => {
    const [activePage, setActivePage] = useState('inventory');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [invoices, setInvoices] = useState<Invoice[]>([]);

    useEffect(() => {
        if (initialPage) {
            setActivePage(initialPage);
        }
    }, [initialPage]);

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                setLoading(true);
                const data = await apiAdminFetchAllData();
                setProducts(data.products);
                setOrders(data.orders);
                setUsers(data.users);
                setTasks(data.tasks);
                setInvoices(data.invoices);
            } catch (err) {
                setError("Failed to load dashboard data.");
            } finally {
                setLoading(false);
            }
        };
        fetchAllData();
    }, []);

    const renderContent = () => {
        if (loading) {
            return <div className="flex justify-center items-center h-full"><LoadingSpinner size={12} /></div>;
        }
        if (error) {
            return <div className="p-8 text-center text-red-500">{error}</div>;
        }
        switch (activePage) {
            case 'inventory':
                return <InventoryManagement products={products} setProducts={setProducts} />;
            case 'products':
                return <ProductManagement products={products} setProducts={setProducts} />;
            case 'orders':
                return <OrderManagement orders={orders} setOrders={setOrders} />;
            case 'users':
                return <UserManagement users={users} setUsers={setUsers} />;
            case 'tasks':
                return <TaskManagement tasks={tasks} setTasks={setTasks} />;
            case 'invoices':
                return <InvoiceManagement invoices={invoices} setInvoices={setInvoices} />;
            case 'shipping':
                return <ShippingManagement />;
            case 'returns':
                return <ReturnsManagement />;
            default:
                return <InventoryManagement products={products} setProducts={setProducts} />;
        }
    };
    
    const NavItem: React.FC<{ page: string; label: string; icon: React.ReactNode }> = ({ page, label, icon }) => (
        <button
            onClick={() => setActivePage(page)}
            className={`flex items-center w-full text-left px-4 py-3 rounded-md transition-colors ${
                activePage === page 
                ? 'bg-red-700 text-white' 
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
        >
            {icon}
            <span className="ml-3">{label}</span>
        </button>
    );

    return (
        <div className="flex min-h-[calc(100vh-185px)]">
            <aside className="w-64 bg-gray-800 text-white p-4 flex flex-col">
                <h2 className="text-2xl font-bold mb-6 text-center">Admin Panel</h2>
                <nav className="flex flex-col space-y-2">
                    <NavItem page="inventory" label="Inventory" icon={<StockIcon />} />
                    <NavItem page="products" label="Products" icon={<ProductIcon />} />
                    <NavItem page="orders" label="Orders" icon={<OrderIcon />} />
                    <NavItem page="returns" label="Returns" icon={<ReviewsIcon />} />
                    <NavItem page="shipping" label="Shipping" icon={<DeliveryIcon />} />
                    <NavItem page="tasks" label="Tasks" icon={<TaskIcon />} />
                    <NavItem page="invoices" label="Invoices" icon={<InvoiceIcon />} />
                    <NavItem page="users" label="Users" icon={<UserAdminIcon />} />
                </nav>
            </aside>
            <main className="flex-1 bg-gray-100">
                {renderContent()}
            </main>
        </div>
    );
};

export default AdminDashboard;