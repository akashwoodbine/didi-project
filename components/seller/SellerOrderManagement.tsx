import React, { useMemo } from 'react';
import type { Order, Product, User } from '../../types';

interface SellerOrderManagementProps {
  currentUser: User;
  allProducts: Product[];
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}

const SellerOrderManagement: React.FC<SellerOrderManagementProps> = ({ currentUser, allProducts, orders, setOrders }) => {

  const sellerOrders = useMemo(() => {
    return orders.filter(order => 
      order.items.some(item => {
        const product = allProducts.find(p => p.id === item.productId);
        return product?.sellerId === currentUser.id;
      })
    );
  }, [orders, allProducts, currentUser.id]);

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    // In a real app, a seller might only be able to change status to "Shipped"
    setOrders(orders.map(order => order.id === orderId ? { ...order, status: newStatus } : order));
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'Shipped': return 'bg-blue-200 text-blue-800';
      case 'Delivered': return 'bg-green-200 text-green-800';
      case 'Processing': return 'bg-yellow-200 text-yellow-800';
      case 'Cancelled': return 'bg-red-200 text-red-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">My Orders</h1>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Order ID</th>
              <th className="py-3 px-6 text-left">Customer</th>
              <th className="py-3 px-6 text-center">Date</th>
              <th className="py-3 px-6 text-center">Total</th>
              <th className="py-3 px-6 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {sellerOrders.map(order => (
              <tr key={order.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">{order.id}</td>
                <td className="py-3 px-6 text-left">{order.customer}</td>
                <td className="py-3 px-6 text-center">{order.date}</td>
                <td className="py-3 px-6 text-center">₹{order.total.toLocaleString('en-IN')}</td>
                <td className="py-3 px-6 text-center">
                  <select 
                    value={order.status} 
                    onChange={(e) => handleStatusChange(order.id, e.target.value as Order['status'])}
                    className={`py-1 px-3 rounded-full text-xs appearance-none border-0 focus:outline-none focus:ring-2 focus:ring-gray-400 ${getStatusColor(order.status)}`}
                  >
                    <option>Processing</option>
                    <option>Shipped</option>
                    <option>Delivered</option>
                    <option>Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SellerOrderManagement;
