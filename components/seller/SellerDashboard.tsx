import React, { useState, useEffect } from 'react';
import type { Product, Order, User, Review, SupportTicket } from '../../types';
import { ProductIcon, OrderIcon, AnalyticsIcon, StockIcon, DeliveryIcon, PaymentIcon, SettingsIcon, ReviewsIcon, SupportIcon } from '../icons/Icons';
import SellerProductManagement from './SellerProductManagement';
import SellerOrderManagement from './SellerOrderManagement';
import SellerAnalytics from './SellerAnalytics';
import StockManagement from './StockManagement';
import DeliveryManagement from './DeliveryManagement';
import PaymentTracking from './PaymentTracking';
import SellerProfile from './SellerProfile';
import SellerReviews from './SellerReviews';
import SupportTickets from './SupportTickets';
import ReturnsManagement from './ReturnsManagement'; // New
import { apiSellerFetchDashboardData } from '../../api/apiService';
import LoadingSpinner from '../LoadingSpinner';


interface SellerDashboardProps {
    currentUser: User;
    onUpdateUser: (user: User) => void;
    initialPage?: string;
}

const SellerDashboard: React.FC<SellerDashboardProps> = ({ currentUser, onUpdateUser, initialPage }) => {
    const [activePage, setActivePage] = useState('stock');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [products, setProducts] = useState<Product[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
    
    useEffect(() => {
        if (initialPage) {
            setActivePage(initialPage);
        }
    }, [initialPage]);

    useEffect(() => {
        if (!currentUser) return;

        const fetchData = async () => {
            try {
                setLoading(true);
                const data = await apiSellerFetchDashboardData(currentUser.id);
                setProducts(data.products);
                setOrders(data.orders);
                setReviews(data.reviews);
                setSupportTickets(data.supportTickets);
            } catch (err) {
                setError('Failed to load dashboard data.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [currentUser]);

    const renderContent = () => {
        if (loading) {
            return <div className="flex justify-center items-center h-full"><LoadingSpinner size={12} /></div>;
        }
        if (error) {
            return <div className="p-8 text-center text-red-500">{error}</div>;
        }

        switch (activePage) {
            case 'products':
                return <SellerProductManagement currentUser={currentUser} allProducts={products} setProducts={setProducts} />;
            case 'orders':
                return <SellerOrderManagement currentUser={currentUser} allProducts={products} orders={orders} setOrders={setOrders} />;
            case 'analytics':
                 return <SellerAnalytics currentUser={currentUser} allProducts={products} orders={orders} />;
            case 'stock':
                return <StockManagement currentUser={currentUser} allProducts={products} setProducts={setProducts} orders={orders} />;
            case 'deliveries':
                return <DeliveryManagement currentUser={currentUser} allProducts={products} orders={orders} setOrders={setOrders} />;
            case 'payments':
                return <PaymentTracking currentUser={currentUser} allProducts={products} orders={orders} />;
            case 'reviews':
                return <SellerReviews currentUser={currentUser} allProducts={products} allReviews={reviews} />;
            case 'settings':
                return <SellerProfile currentUser={currentUser} onUpdateUser={onUpdateUser} />;
            case 'support':
                return <SupportTickets currentUser={currentUser} tickets={supportTickets} setTickets={setSupportTickets} />;
            case 'returns':
                return <ReturnsManagement currentUser={currentUser} />;
            default:
                return <StockManagement currentUser={currentUser} allProducts={products} setProducts={setProducts} orders={orders} />;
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
                <h2 className="text-2xl font-bold mb-6 text-center">Seller Panel</h2>
                <div className="mb-4 text-center">
                    <p className="font-semibold">{currentUser.storeName}</p>
                    <p className="text-sm text-gray-400">{currentUser.email}</p>
                </div>
                <nav className="flex flex-col space-y-2">
                    <NavItem page="stock" label="Stock & Inventory" icon={<StockIcon />} />
                    <NavItem page="products" label="My Products" icon={<ProductIcon />} />
                    <NavItem page="orders" label="My Orders" icon={<OrderIcon />} />
                    <NavItem page="deliveries" label="Deliveries" icon={<DeliveryIcon />} />
                    <NavItem page="returns" label="Returns & Cancellations" icon={<ReviewsIcon />} />
                    <NavItem page="payments" label="Payments" icon={<PaymentIcon />} />
                    <NavItem page="analytics" label="Analytics" icon={<AnalyticsIcon />} />
                    <NavItem page="reviews" label="Product Reviews" icon={<ReviewsIcon />} />
                    <NavItem page="settings" label="Profile & Settings" icon={<SettingsIcon />} />
                    <NavItem page="support" label="Support Tickets" icon={<SupportIcon />} />
                </nav>
            </aside>
            <main className="flex-1 bg-gray-100">
                {renderContent()}
            </main>
        </div>
    );
};

export default SellerDashboard;