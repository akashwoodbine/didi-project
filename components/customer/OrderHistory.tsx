import React, { useState, useEffect } from 'react';
import type { Order, User, Product } from '../../types';
import { apiCustomerFetchOrders, apiRequestCancellation, apiGetAllProducts } from '../../api/apiService';
import LoadingSpinner from '../LoadingSpinner';
import ReturnRequestModal from './ReturnRequestModal'; // New modal for returns

interface OrderHistoryProps {
    currentUser: User;
}

const OrderHistory: React.FC<OrderHistoryProps> = ({ currentUser }) => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<{order: Order, product: Product} | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // In a real app, you might fetch products only as needed, but for simplicity we fetch all here
                const [fetchedOrders, fetchedProducts] = await Promise.all([
                    apiCustomerFetchOrders(currentUser.id),
                    // This is a placeholder for getting product details. In a real app this would be more efficient.
                     apiGetAllProducts()
                ]);
                setOrders(fetchedOrders);
                setProducts(fetchedProducts); // This is not a real API endpoint, just simulating getting product data
            } catch (err) {
                setError('Failed to fetch order history.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [currentUser.id]);

    const getProductDetails = (productId: number): Product | undefined => {
        // This is inefficient. In a real app, you might have product details with the order,
        // or a better way to look them up. For now, we'll use the local products state.
        return products.find(p => p.id === productId);
    };

    const handleCancelOrder = async (orderId: string) => {
        if (window.confirm('Are you sure you want to cancel this order?')) {
            try {
                await apiRequestCancellation(orderId, 'Cancelled by customer');
                setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'Cancelled' } : o));
                alert('Your cancellation request has been submitted.');
            } catch (err) {
                alert((err as Error).message);
            }
        }
    };

    const openReturnModal = (order: Order, item: { productId: number }) => {
        const product = getProductDetails(item.productId);
        if (product) {
            setSelectedItem({ order, product });
            setIsReturnModalOpen(true);
        } else {
            alert("Product details could not be found.");
        }
    };

    if (loading) {
        return <div className="bg-white p-6 rounded-lg shadow-md flex justify-center items-center h-64"><LoadingSpinner size={10} /></div>;
    }

    if (error) {
        return <div className="bg-white p-6 rounded-lg shadow-md text-red-500">{error}</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            {isReturnModalOpen && selectedItem && (
                 <ReturnRequestModal
                    order={selectedItem.order}
                    product={selectedItem.product}
                    onClose={() => setIsReturnModalOpen(false)}
                    onSuccess={() => {
                        setIsReturnModalOpen(false);
                        // Optionally update order status locally
                    }}
                />
            )}
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h2>
            {orders.length === 0 ? (
                <p className="text-gray-500">You have not placed any orders yet.</p>
            ) : (
                <div className="space-y-8">
                    {orders.map(order => (
                        <div key={order.id} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start bg-gray-50 p-3 rounded-t-lg border-b">
                                <div>
                                    <p className="font-semibold">Order ID: <span className="text-gray-700">{order.id}</span></p>
                                    <p className="text-sm text-gray-500">Placed on: {order.date}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold">Total: ₹{(order.total + order.shippingCost).toLocaleString('en-IN')}</p>
                                     <p className="text-sm font-semibold text-blue-600">{order.status}</p>
                                </div>
                            </div>
                            <div className="p-3">
                                {order.items.map(item => {
                                    const product = getProductDetails(item.productId);
                                    return (
                                        <div key={item.productId} className="flex justify-between items-center py-3 border-b last:border-b-0">
                                            <div>
                                                <p className="font-semibold">{product?.name || `Product ID: ${item.productId}`}</p>
                                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                            </div>
                                            {order.status === 'Delivered' && (
                                                <button onClick={() => openReturnModal(order, item)} className="text-sm bg-gray-200 text-gray-800 px-3 py-1 rounded-md hover:bg-gray-300">
                                                    Return/Replace Item
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                             {order.status === 'Processing' && (
                                <div className="p-3 text-right">
                                     <button onClick={() => handleCancelOrder(order.id)} className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-md hover:bg-red-200">
                                        Cancel Order
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default OrderHistory;