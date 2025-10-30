import React, { useMemo } from 'react';
import type { User, Order, Product } from '../../types';

interface PaymentTrackingProps {
  currentUser: User;
  allProducts: Product[];
  orders: Order[];
}

const PaymentTracking: React.FC<PaymentTrackingProps> = ({ currentUser, allProducts, orders }) => {
  const ADMIN_COMMISSION_RATE = 0.05; // 5%

  const sellerDeliveredOrders = useMemo(() => {
    return orders.filter(order =>
      order.status === 'Delivered' &&
      order.items.some(item => {
        const product = allProducts.find(p => p.id === item.productId);
        return product?.sellerId === currentUser.id;
      })
    );
  }, [orders, allProducts, currentUser.id]);

  const totalEarnings = useMemo(() => {
    return sellerDeliveredOrders.reduce((acc, order) => acc + order.total, 0);
  }, [sellerDeliveredOrders]);

  const adminCommission = totalEarnings * ADMIN_COMMISSION_RATE;
  const netPayout = totalEarnings - adminCommission;
  
  const StatCard: React.FC<{ title: string; value: string; note?: string }> = ({ title, value, note }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
      {note && <p className="text-xs text-gray-400 mt-1">{note}</p>}
    </div>
  );
  
  const getStatusColor = (status: 'Completed' | 'Processing') => {
      return status === 'Completed' ? 'bg-green-200 text-green-800' : 'bg-yellow-200 text-yellow-800';
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Payments & Earnings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Earnings" value={`₹${totalEarnings.toLocaleString('en-IN')}`} note="Based on delivered orders" />
        <StatCard title="Admin Commission" value={`- ₹${adminCommission.toLocaleString('en-IN')}`} note={`5% of Total Earnings`} />
        <StatCard title="Net Payout" value={`₹${netPayout.toLocaleString('en-IN')}`} note="Total Earnings minus Commission" />
      </div>

      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <h2 className="text-xl font-bold text-gray-800 p-4 border-b">Payout History</h2>
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Payout ID</th>
              <th className="py-3 px-6 text-center">Date</th>
              <th className="py-3 px-6 text-right">Amount</th>
              <th className="py-3 px-6 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {currentUser.payouts && currentUser.payouts.map(payout => (
              <tr key={payout.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left font-medium">{payout.id}</td>
                <td className="py-3 px-6 text-center">{payout.date}</td>
                <td className="py-3 px-6 text-right font-semibold">₹{payout.amount.toLocaleString('en-IN')}</td>
                <td className="py-3 px-6 text-center">
                    <span className={`py-1 px-3 rounded-full text-xs ${getStatusColor(payout.status)}`}>
                        {payout.status}
                    </span>
                </td>
              </tr>
            ))}
            {(!currentUser.payouts || currentUser.payouts.length === 0) && (
                <tr>
                    <td colSpan={4} className="text-center py-6 text-gray-500">No payout history found.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentTracking;