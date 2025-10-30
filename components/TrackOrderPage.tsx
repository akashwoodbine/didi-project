import React, { useState } from 'react';
import type { Order, Product } from '../types';
import { apiTrackOrder } from '../api/apiService';
import LoadingSpinner from './LoadingSpinner';
import GuestOrderDetail from './GuestOrderDetail';

const TrackOrderPage: React.FC = () => {
    const [orderId, setOrderId] = useState('');
    const [email, setEmail] = useState('');
    const [orderData, setOrderData] = useState<{ order: Order, products: Product[] } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setOrderData(null);
        try {
            const data = await apiTrackOrder(orderId, email);
            setOrderData(data);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setOrderData(null);
        setOrderId('');
        setEmail('');
        setError('');
    };

    if (orderData) {
        return (
            <div className="bg-gray-100 min-h-[calc(100vh-185px)] py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <button onClick={handleReset} className="text-sm font-medium text-[#D9232D] hover:text-red-700 mb-4">
                        &larr; Look up another order
                    </button>
                    <GuestOrderDetail order={orderData.order} products={orderData.products} />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-185px)] flex items-center justify-center bg-gray-50 py-12 px-4">
            <div className="max-w-md w-full">
                <div className="bg-white p-8 shadow-lg rounded-lg">
                    <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
                        Track Your Order
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="orderId" className="block text-sm font-medium text-gray-700">Order ID</label>
                            <input id="orderId" name="orderId" type="text" required value={orderId} onChange={e => setOrderId(e.target.value.trim())} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="e.g., ORD162524..." />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                            <input id="email" name="email" type="email" required value={email} onChange={e => setEmail(e.target.value.trim())} className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="The email used during checkout" />
                        </div>
                        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                        <div>
                            <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#D9232D] hover:bg-red-700 disabled:bg-red-300">
                                {loading ? <LoadingSpinner size={5} /> : 'Find Order'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default TrackOrderPage;