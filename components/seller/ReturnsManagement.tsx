import React, { useState, useEffect } from 'react';
import type { User, ReturnRequest, CancellationRequest, Product } from '../../types';
import { apiSellerFetchRequests, apiSellerUpdateRequestStatus, apiGetAllProducts } from '../../api/apiService';
import LoadingSpinner from '../LoadingSpinner';

interface ReturnsManagementProps {
    currentUser: User;
}

const ReturnsManagement: React.FC<ReturnsManagementProps> = ({ currentUser }) => {
    const [returns, setReturns] = useState<ReturnRequest[]>([]);
    const [cancellations, setCancellations] = useState<CancellationRequest[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<'returns' | 'cancellations'>('returns');
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // This is inefficient; a real app would fetch product data more selectively
                const [requests, allProducts] = await Promise.all([
                    apiSellerFetchRequests(currentUser.id),
                    apiGetAllProducts()
                ]);
                setReturns(requests.returns);
                setCancellations(requests.cancellations);
                setProducts(allProducts);
            } catch (err) {
                setError('Failed to load requests.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [currentUser.id]);
    
    const getProductName = (productId: number) => {
        return products.find(p => p.id === productId)?.name || `Product ID: ${productId}`;
    };

    const handleUpdate = async (requestId: string, newStatus: 'Approved' | 'Rejected' | 'Received') => {
        setUpdatingId(requestId);
        try {
            const updatedRequest = await apiSellerUpdateRequestStatus(requestId, newStatus);
            if (requestId.startsWith('RET')) {
                setReturns(returns.map(r => r.id === requestId ? updatedRequest as ReturnRequest : r));
            } else {
                setCancellations(cancellations.map(c => c.id === requestId ? updatedRequest as CancellationRequest : c));
            }
        } catch (err) {
            alert('Failed to update request status.');
        } finally {
            setUpdatingId(null);
        }
    };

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
    
    const renderReturns = () => (
        <div className="space-y-4">
            {returns.map(req => (
                <div key={req.id} className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                        <div className="md:col-span-2">
                            <p className="font-semibold">{getProductName(req.productId)}</p>
                            <p className="text-xs text-gray-500">Order: {req.orderId}</p>
                            <p className="text-xs text-gray-500">Request ID: {req.id}</p>
                        </div>
                        <div className="text-sm">
                            <p className="font-medium">Reason: {req.reason}</p>
                            {req.comments && <p className="text-gray-600">"{req.comments}"</p>}
                        </div>
                        <div className="text-center">{getStatusBadge(req.status)}</div>
                        <div className="flex justify-center space-x-2">
                             {req.status === 'Pending' && (
                                <>
                                    <button disabled={!!updatingId} onClick={() => handleUpdate(req.id, 'Rejected')} className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-md hover:bg-red-200 disabled:opacity-50">Reject</button>
                                    <button disabled={!!updatingId} onClick={() => handleUpdate(req.id, 'Approved')} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-md hover:bg-green-200 disabled:opacity-50">Approve</button>
                                </>
                            )}
                            {req.status === 'Approved' && (
                                <button disabled={!!updatingId} onClick={() => handleUpdate(req.id, 'Received')} className="text-xs bg-indigo-100 text-indigo-700 px-3 py-1 rounded-md hover:bg-indigo-200 disabled:opacity-50">Mark as Received</button>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
    
     const renderCancellations = () => (
        <div className="space-y-4">
            {cancellations.map(req => (
                 <div key={req.id} className="bg-white p-4 rounded-lg shadow-sm border">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        <div>
                            <p className="font-semibold">Order: {req.orderId}</p>
                            <p className="text-xs text-gray-500">Request ID: {req.id}</p>
                        </div>
                        <div className="text-sm">
                            <p className="font-medium">Reason: {req.reason}</p>
                        </div>
                        <div className="text-center">{getStatusBadge(req.status)}</div>
                        <div className="flex justify-center space-x-2">
                            {req.status === 'Pending' && (
                                <>
                                    <button disabled={!!updatingId} onClick={() => handleUpdate(req.id, 'Rejected')} className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-md hover:bg-red-200 disabled:opacity-50">Reject</button>
                                    <button disabled={!!updatingId} onClick={() => handleUpdate(req.id, 'Approved')} className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-md hover:bg-green-200 disabled:opacity-50">Approve</button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );


    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Returns & Cancellations</h1>
            <div className="border-b mb-4">
                 <nav className="-mb-px flex space-x-6">
                    <button onClick={() => setActiveTab('returns')} className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'returns' ? 'border-red-500 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                        Return Requests ({returns.length})
                    </button>
                     <button onClick={() => setActiveTab('cancellations')} className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'cancellations' ? 'border-red-500 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                        Cancellation Requests ({cancellations.length})
                    </button>
                </nav>
            </div>
            
            {loading && <div className="flex justify-center items-center h-64"><LoadingSpinner size={10} /></div>}
            {error && <p className="text-red-500">{error}</p>}

            {!loading && !error && (
                <>
                    {activeTab === 'returns' ? renderReturns() : renderCancellations()}
                </>
            )}
        </div>
    );
};

export default ReturnsManagement;