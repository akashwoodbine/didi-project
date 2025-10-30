import React, { useState } from 'react';
import type { UserAddress } from '../types';
import { useCart } from '../context/CartContext';
import { apiCreateOrder } from '../api/apiService';

interface CheckoutPageProps {
    onOrderSuccess: (orderId: string) => void;
}

const CheckoutPage: React.FC<CheckoutPageProps> = ({ onOrderSuccess }) => {
    const { cartItems, getCartTotal, clearCart } = useCart();
    // Fix: Update address state to include email field and use UserAddress type.
    const [address, setAddress] = useState<UserAddress>({
        name: '',
        street: '',
        city: '',
        state: '',
        pinCode: '',
        phone: '',
        email: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAddress({ ...address, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const newOrder = await apiCreateOrder(null, cartItems, address);
            clearCart();
            onOrderSuccess(newOrder.id);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };
    
    const subtotal = getCartTotal();
    const shippingCost = subtotal > 500 ? 0 : 50;
    const total = subtotal + shippingCost;

    return (
        <div className="bg-gray-100 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-light text-center text-gray-900 mb-8">Checkout</h1>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Shipping Form */}
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h2 className="text-2xl font-semibold mb-6">Shipping Information</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input type="text" name="name" value={address.name} onChange={handleChange} placeholder="Full Name" required className="w-full p-2 border rounded-md"/>
                            {/* Fix: Add email input to capture guest's email for order tracking. */}
                            <input type="email" name="email" value={address.email} onChange={handleChange} placeholder="Email Address" required className="w-full p-2 border rounded-md"/>
                            <input type="tel" name="phone" value={address.phone} onChange={handleChange} placeholder="Phone Number" required className="w-full p-2 border rounded-md"/>
                            <input type="text" name="street" value={address.street} onChange={handleChange} placeholder="Street Address" required className="w-full p-2 border rounded-md"/>
                            <input type="text" name="city" value={address.city} onChange={handleChange} placeholder="City" required className="w-full p-2 border rounded-md"/>
                            <div className="grid grid-cols-2 gap-4">
                                <input type="text" name="state" value={address.state} onChange={handleChange} placeholder="State" required className="w-full p-2 border rounded-md"/>
                                <input type="text" name="pinCode" value={address.pinCode} onChange={handleChange} placeholder="Pin Code" required className="w-full p-2 border rounded-md"/>
                            </div>
                             {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                            <button type="submit" disabled={loading || cartItems.length === 0} className="w-full mt-4 bg-[#D9232D] text-white py-3 rounded-md text-lg font-semibold hover:bg-red-700 disabled:bg-red-300">
                                {loading ? 'Placing Order...' : `Place Order (₹${total.toLocaleString('en-IN')})`}
                            </button>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-white p-8 rounded-lg shadow-md">
                        <h2 className="text-2xl font-semibold mb-6">Your Order</h2>
                        <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                            {cartItems.map(item => (
                                <div key={item.id} className="flex justify-between items-center">
                                    <div className="flex items-center">
                                        <img src={item.imageUrls[0]} alt={item.name} className="w-16 h-16 object-cover rounded-md mr-4"/>
                                        <div>
                                            <p className="font-semibold text-sm">{item.name}</p>
                                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                    </div>
                                    <p className="font-semibold text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                                </div>
                            ))}
                        </div>
                        <div className="border-t mt-6 pt-6 space-y-2">
                            <div className="flex justify-between">
                                <p className="text-gray-600">Subtotal</p>
                                <p className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</p>
                            </div>
                            <div className="flex justify-between">
                                <p className="text-gray-600">Shipping</p>
                                <p className="font-semibold">₹{shippingCost.toLocaleString('en-IN')}</p>
                            </div>
                            <div className="border-t pt-4 mt-4 flex justify-between items-baseline">
                                <p className="text-lg font-bold">Total</p>
                                <p className="text-2xl font-bold text-[#D9232D]">₹{total.toLocaleString('en-IN')}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutPage;