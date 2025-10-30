import React, { useState } from 'react';
import type { Order, Product } from '../../types';
import { apiRequestReturn } from '../../api/apiService';

interface ReturnRequestModalProps {
    order: Order;
    product: Product;
    onClose: () => void;
    onSuccess: () => void;
}

const ReturnRequestModal: React.FC<ReturnRequestModalProps> = ({ order, product, onClose, onSuccess }) => {
    const [reason, setReason] = useState('');
    const [comments, setComments] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!reason) {
            setError('Please select a reason for the return.');
            return;
        }
        setError('');
        setIsSubmitting(true);

        try {
            await apiRequestReturn(order.id, product.id, reason, comments);
            alert('Your return request has been submitted successfully!');
            onSuccess();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const returnReasons = [
        "Item not as described",
        "Received wrong item",
        "Item was damaged or defective",
        "Changed my mind",
        "Received wrong size",
        "Other"
    ];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-4">Request a Return</h2>
                <div className="flex items-center space-x-4 mb-6 border-b pb-4">
                    <img src={product.imageUrls[0]} alt={product.name} className="w-20 h-20 object-cover rounded-md"/>
                    <div>
                        <h3 className="font-semibold">{product.name}</h3>
                        <p className="text-sm text-gray-500">From Order: {order.id}</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Reason for return</label>
                            <select
                                id="reason"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm rounded-md"
                                required
                            >
                                <option value="">-- Select a reason --</option>
                                {returnReasons.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="comments" className="block text-sm font-medium text-gray-700">Comments (optional)</label>
                            <textarea
                                id="comments"
                                rows={3}
                                value={comments}
                                onChange={(e) => setComments(e.target.value)}
                                className="mt-1 block w-full shadow-sm sm:text-sm border-gray-300 rounded-md"
                                placeholder="Provide more details if necessary"
                            />
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
                    
                    <div className="flex justify-end space-x-4 mt-8 pt-4 border-t">
                        <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700 disabled:opacity-50">
                            {isSubmitting ? 'Submitting...' : 'Submit Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReturnRequestModal;