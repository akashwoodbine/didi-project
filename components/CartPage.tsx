import React from 'react';
import { useCart } from '../context/CartContext';
import { DeleteIcon } from './icons/Icons';
import type { CartItem } from '../types';

interface CartPageProps {
    onNavigate: (page: string) => void;
}

const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
    const { cartItems, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();

    const handleCheckout = () => {
        onNavigate('checkout');
    }

    if (cartItems.length === 0) {
        return (
            <div className="text-center py-20">
                <h2 className="text-3xl font-bold text-gray-800">Your Cart is Empty</h2>
                <p className="text-gray-600 mt-4">Looks like you haven't added anything to your cart yet.</p>
                <button onClick={() => onNavigate('products')} className="mt-8 bg-[#D9232D] text-white font-bold py-3 px-8 rounded hover:bg-red-700">
                    Continue Shopping
                </button>
            </div>
        );
    }

    const cartTotal = getCartTotal();

    return (
        <div className="bg-gray-100 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-light text-center text-gray-900 mb-8">Shopping Cart</h1>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                        <div className="flex justify-between items-center border-b pb-4 mb-4">
                            <h2 className="text-xl font-semibold">Your Items ({cartItems.length})</h2>
                            <button onClick={clearCart} className="text-sm text-red-600 hover:underline">Clear Cart</button>
                        </div>
                        <div className="space-y-6">
                            {cartItems.map((item: CartItem) => (
                                <div key={item.id} className="flex flex-col sm:flex-row items-center justify-between">
                                    <div className="flex items-center mb-4 sm:mb-0">
                                        <img src={item.imageUrls[0]} alt={item.name} className="w-24 h-24 object-cover rounded-md mr-4"/>
                                        <div>
                                            <h3 className="font-semibold text-gray-800">{item.name}</h3>
                                            <p className="text-sm text-gray-500">Price: ₹{item.price.toLocaleString('en-IN')}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <div className="flex items-center border border-gray-300 rounded-md">
                                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2 py-1 text-gray-700 focus:outline-none">-</button>
                                            <input 
                                                type="number" 
                                                value={item.quantity} 
                                                onChange={(e) => updateQuantity(item.id, parseInt(e.target.value, 10) || 1)} 
                                                className="w-12 text-center border-l border-r border-gray-300 focus:outline-none"
                                                min="1"
                                                max={item.stock}
                                            />
                                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2 py-1 text-gray-700 focus:outline-none">+</button>
                                        </div>
                                        <p className="font-semibold w-24 text-right">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                                        <button onClick={() => removeFromCart(item.id)} className="text-gray-500 hover:text-red-500">
                                            <DeleteIcon />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-xl font-semibold border-b pb-4 mb-4">Order Summary</h2>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <p className="text-gray-600">Subtotal</p>
                                    <p className="font-semibold">₹{cartTotal.toLocaleString('en-IN')}</p>
                                </div>
                                <div className="flex justify-between">
                                    <p className="text-gray-600">Shipping</p>
                                    <p className="font-semibold">{cartTotal > 500 ? 'Free' : `₹50.00`}</p>
                                </div>
                                <div className="border-t pt-4 mt-4 flex justify-between items-baseline">
                                    <p className="text-lg font-bold">Total</p>
                                    <p className="text-2xl font-bold text-[#D9232D]">₹{(cartTotal > 500 ? cartTotal : cartTotal + 50).toLocaleString('en-IN')}</p>
                                </div>
                            </div>
                            <button 
                                onClick={handleCheckout}
                                className="mt-6 w-full bg-[#D9232D] text-white py-3 rounded-md text-lg font-semibold hover:bg-red-700 transition-colors"
                            >
                                Proceed to Checkout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;