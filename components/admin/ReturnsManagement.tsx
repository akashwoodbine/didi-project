import React, { useState, useEffect, useMemo } from 'react';
import type { ReturnRequest, CancellationRequest, Product, User } from '../../types';
import { apiAdminFetchAllRequests, apiAdminProcessRefund, apiGetAllProducts, apiGetAllUsers } from '../../api/apiService';
import LoadingSpinner from '../LoadingSpinner';

const ReturnsManagement: React.FC = () => {
    const [returns, setReturns] = useState<ReturnRequest[]>([]);
    const [cancellations, setCancellations] = useState<CancellationRequest[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('All');
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Inefficient, but for simulation. A real API would join this data.
                const [requests, allProducts, allUsers] = await Promise.all([
                    apiAdminFetchAllRequests(),
                    apiGetAllProducts(),
                    apiGetAllUsers()
                ]);
                setReturns(requests.returns);
                setCancellations(requests.cancellations);
                setProducts(allProducts);
                setUsers(allUsers);
            } catch (err) {
                setError('Failed to load requests.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getDetails = (req: ReturnRequest) => {
        const product = products.find(p => p.id === req.productId);
        const seller = users.find(u => u.id === req.sellerId);
        const customer = users.find(u => u.id === req.customerId);
        return {
            productName: product?.name || 'Unknown',
            sellerName: seller?.storeName || 'Unknown',
            customerName: customer?.name || 'Unknown',
        };
    };

    const handleRefund = async (requestId: string, action: 'approve' | 'reject') => {
        setUpdatingId(requestId);
        try {
            const newStatus = action === 'approve' ? 'Refund Approved' : 'Refund Rejected';
            const updatedRequest = await apiAdminProcessRefund(requestId, newStatus);
            setReturns(returns.map(r => r.id === requestId ? updatedRequest : r));
        } catch (err) {
            alert('Failed to process refund.');
        } finally {
            setUpdatingId(null);
        }
    };
    
    const filteredReturns = useMemo(() => {
        if (filter === 'All') return returns;
        if (filter === 'Action Required') return returns.filter(r => r.status === 'Received');
        return returns.filter(r => r.status === filter);
    }, [returns, filter]);
    
    const statusOptions = ['All', 'Action Required', 'Pending', 'Approved', 'Received', 'Refund Approved', 'Refund Rejected', 'Rejected'];

    const getStatusBadge = (status: ReturnRequest['status']) => {
        const colors: { [key: string]: string } = {
            Pending: 'bg-yellow-200 text-yellow-800',
            Approved: 'bg-blue-200 text-blue-800',
            Received: 'bg-indigo-200 text-indigo-800',
            Rejected: 'bg-red-200 text-red-800',
            'Refund Approved': 'bg-green-200 text-green-800',
            'Refund Rejected': 'bg-gray-500 text-white',
        };
        return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[status] || 'bg-gray-200'}`}>{status}</span>;
    };

    if (loading) return <div className="flex justify-center items-center h-full"><LoadingSpinner size={12} /></div>;
    if (error) return <p className="text-center text-red-500 p-8">{error}</p>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Returns & Refunds Management</h1>
            <div className="mb-6 flex space-x-2">
                {statusOptions.map(s => (
                    <button key={s} onClick={() => setFilter(s)} className={`px-3 py-1 text-sm rounded-md ${filter === s ? 'bg-red-600 text-white' : 'bg-white hover:bg-gray-100'}`}>
                        {s}
                    </button>
                ))}
            </div>
            
            <div className="bg-white shadow-md rounded-lg overflow-x-auto">
                <table className="w-full table-auto">
                    <thead>
                        <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
                            <th className="py-3 px-6 text-left">Request Details</th>
                            <th className="py-3 px-6 text-left">Product / Seller</th>
                            <th className="py-3 px-6 text-left">Customer</th>
                            <th className="py-3 px-6 text-center">Status</th>
                            <th className="py-3 px-6 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody className="text-gray-600 text-sm font-light">
                        {filteredReturns.map(req => {
                            const { productName, sellerName, customerName } = getDetails(req);
                            return (
                                <tr key={req.id} className="border-b border-gray-200 hover:bg-gray-100">
                                    <td className="py-3 px-6">
                                        <p className="font-semibold">{req.id}</p>
                                        <p className="text-xs text-gray-500">Order: {req.orderId}</p>
                                    </td>
                                    <td className="py-3 px-6">
                                        <p className="font-semibold">{productName}</p>
                                        <p className="text-xs text-gray-500">Sold by: {sellerName}</p>
                                    </td>
                                    <td className="py-3 px-6">{customerName}</td>
                                    <td className="py-3 px-6 text-center">{getStatusBadge(req.status)}</td>
                                    <td className="py-3 px-6 text-center">
                                        {req.status === 'Received' ? (
                                            <div className="flex justify-center space-x-2">
                                                <button disabled={!!updatingId} onClick={() => handleRefund(req.id, 'reject')} className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-md hover:bg-red-200 disabled:opacity-50">Reject Refund</button>
                                                <button disabled={!!updatingId} onClick={() => handleRefund(req.id, 'approve')} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-md hover:bg-green-200 disabled:opacity-50">Approve Refund</button>
                                            </div>
                                        ) : <span className="text-gray-400 text-xs">—</span>}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReturnsManagement;