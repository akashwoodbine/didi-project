import React, { useState } from 'react';
import type { User } from '../../types';
import OrderHistory from './OrderHistory';

interface CustomerDashboardProps {
    currentUser: User;
}

const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ currentUser }) => {
    const [activeTab, setActiveTab] = useState('orders');

    const renderContent = () => {
        switch (activeTab) {
            case 'orders':
                return <OrderHistory currentUser={currentUser} />;
            // Add cases for 'profile', 'address', etc. in the future
            default:
                return <OrderHistory currentUser={currentUser} />;
        }
    };

    const NavItem: React.FC<{ tab: string; label: string }> = ({ tab, label }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 font-medium rounded-md text-sm ${
                activeTab === tab
                    ? 'bg-red-100 text-[#D9232D]'
                    : 'text-gray-600 hover:bg-gray-100'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="bg-gray-100 min-h-[calc(100vh-185px)]">
            <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">My Account</h1>
                <p className="text-gray-600 mb-8">Welcome back, {currentUser.name}!</p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <aside className="md:col-span-1">
                        <div className="bg-white p-4 rounded-lg shadow-md">
                            <nav className="flex flex-col space-y-2">
                                <NavItem tab="orders" label="My Orders" />
                                <NavItem tab="profile" label="Profile Details" />
                                <NavItem tab="addresses" label="Addresses" />
                            </nav>
                        </div>
                    </aside>
                    <main className="md:col-span-3">
                        {renderContent()}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default CustomerDashboard;
