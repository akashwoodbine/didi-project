import React, { useState, useMemo } from 'react';
import type { Order } from '../../types';

interface OrderManagementProps {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}

type StatusFilter = Order['status'] | 'All';

const OrderManagement: React.FC<OrderManagementProps> = ({ orders, setOrders }) => {
  const [filter, setFilter] = useState<StatusFilter>('All');

  const filteredOrders = useMemo(() => {
    if (filter === 'All') return orders;
    return orders.filter(order => order.status === filter);
  }, [orders, filter]);

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Shipped': return 'bg-blue-200 text-blue-800';
      case 'Delivered': return 'bg-green-200 text-green-800';
      case 'Processing': return 'bg-yellow-200 text-yellow-800';
      case 'Cancelled': return 'bg-red-200 text-red-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };
  
  const statusOptions: StatusFilter[] = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Order Management</h1>
      
      <div className="mb-6 flex space-x-2">
        {statusOptions.map(status => (
            <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 text-sm font-medium rounded-md border-2 transition-colors ${
                    filter === status
                        ? 'bg-[#D9232D] text-white border-[#D9232D]'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                }`}
            >
                {status}
            </button>
        ))}
      </div>
      
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Order Details</th>
              <th className="py-3 px-6 text-left">Customer</th>
              <th className="py-3 px-6 text-left">Shipping Info</th>
              <th className="py-3 px-6 text-center">Total</th>
              <th className="py-3 px-6 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {filteredOrders.map(order => (
              <tr key={order.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">
                    <div className="font-semibold">{order.id}</div>
                    <div className="text-xs text-gray-500">{order.date}</div>
                </td>
                <td className="py-3 px-6 text-left">{order.customer}</td>
                <td className="py-3 px-6 text-left">
                    <div className="text-xs">{order.shippingAddress}</div>
                    {order.trackingId && (
                         <div className="text-xs text-blue-600 font-semibold mt-1">{order.courierService}: {order.trackingId}</div>
                    )}
                </td>
                <td className="py-3 px-6 text-center">₹{(order.total + order.shippingCost).toLocaleString('en-IN')}</td>
                <td className="py-3 px-6 text-center">
                  <span className={`py-1 px-3 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
             {filteredOrders.length === 0 && (
                <tr><td colSpan={5} className="py-6 text-center text-gray-500">No orders match the selected filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderManagement;