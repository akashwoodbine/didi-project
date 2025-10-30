import React, { useState } from 'react';
import type { Order, Product } from '../types';
import { apiRequestCancellation } from '../api/apiService';
import ReturnRequestModal from './customer/ReturnRequestModal';

interface GuestOrderDetailProps {
    order: Order;
    products: Product[];
}

const GuestOrderDetail: React.FC<GuestOrderDetailProps> = ({ order: initialOrder, products }) => {
    const [order, setOrder] = useState(initialOrder);
    const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<{ order: Order, product: Product } | null>(null);

    const getProductDetails = (productId: number): Product | undefined => {
        return products.find(p => p.id === productId);
    };

    const handleCancelOrder = async (orderId: string) => {
        if (window.confirm('Are you sure you want to request a cancellation for this order?')) {
            try {
                // Note: Guest cancellations may need special handling in a real backend
                // For this simulation, we pass a dummy customerId (0) if not present
                await apiRequestCancellation(orderId, 'Cancelled by customer');
                setOrder({ ...order, status: 'Cancelled' }); // Optimistic UI update
                alert('Your cancellation request has been submitted to the seller for approval.');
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

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            {isReturnModalOpen && selectedItem && (
                 <ReturnRequestModal
                    order={selectedItem.order}
                    product={selectedItem.product}
                    onClose={() => setIsReturnModalOpen(false)}
                    onSuccess={() => {
                        setIsReturnModalOpen(false);
                        // In a real app, you might refresh the order details here
                    }}
                />
            )}
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Order Details</h2>
            <div className="border rounded-lg">
                <div className="flex flex-col sm:flex-row justify-between items-start bg-gray-50 p-4 rounded-t-lg border-b">
                    <div>
                        <p className="font-semibold">Order ID: <span className="text-gray-700">{order.id}</span></p>
                        <p className="text-sm text-gray-500">Placed on: {order.date}</p>
                    </div>
                    <div className="text-left sm:text-right mt-2 sm:mt-0">
                        <p className="font-semibold">Total: ₹{(order.total + order.shippingCost).toLocaleString('en-IN')}</p>
                         <p className="text-sm font-semibold text-blue-600">{order.status}</p>
                    </div>
                </div>
                <div className="p-4">
                    <h3 className="font-semibold mb-2">Items in this order:</h3>
                    {order.items.map(item => {
                        const product = getProductDetails(item.productId);
                        return (
                            <div key={item.productId} className="flex flex-col sm:flex-row justify-between items-center py-4 border-b last:border-b-0">
                                <div className="flex items-center mb-3 sm:mb-0">
                                    <img src={product?.imageUrls[0]} alt={product?.name} className="w-16 h-16 object-cover rounded-md mr-4" />
                                    <div>
                                        <p className="font-semibold">{product?.name || `Product ID: ${item.productId}`}</p>
                                        <p className="text-sm text-gray-500">Qty: {item.quantity} | Price: ₹{item.price.toLocaleString('en-IN')}</p>
                                    </div>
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
                    <div className="p-4 text-right bg-gray-50 rounded-b-lg">
                         <button onClick={() => handleCancelOrder(order.id)} className="text-sm bg-red-100 text-red-700 px-4 py-2 rounded-md hover:bg-red-200">
                            Request Cancellation
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GuestOrderDetail;