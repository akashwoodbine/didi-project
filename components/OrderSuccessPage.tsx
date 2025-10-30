import React from 'react';

interface OrderSuccessPageProps {
    orderId: string | null;
    onNavigate: (page: string) => void;
}

const OrderSuccessPage: React.FC<OrderSuccessPageProps> = ({ orderId, onNavigate }) => {
    return (
        <div className="text-center py-20 bg-gray-50">
            <div className="max-w-md mx-auto bg-white p-10 rounded-lg shadow-lg">
                 <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <h2 className="text-3xl font-bold text-gray-800">Order Placed Successfully!</h2>
                <p className="text-gray-600 mt-4">Thank you for your purchase. Your order is being processed.</p>
                {orderId && (
                    <p className="text-gray-800 mt-2 font-semibold">
                        Your Order ID is: <span className="text-[#D9232D]">{orderId}</span>
                    </p>
                )}
                <p className="text-sm text-gray-500 mt-4">You will receive an email confirmation shortly.</p>
                <button onClick={() => onNavigate('home')} className="mt-8 bg-[#D9232D] text-white font-bold py-3 px-8 rounded hover:bg-red-700">
                    Continue Shopping
                </button>
            </div>
        </div>
    );
};

export default OrderSuccessPage;