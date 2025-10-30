import React, { useMemo } from 'react';
import type { Order, Product, User } from '../../types';
import AnalyticsChart from './AnalyticsChart';

interface SellerAnalyticsProps {
  currentUser: User;
  allProducts: Product[];
  orders: Order[];
}

const SellerAnalytics: React.FC<SellerAnalyticsProps> = ({ currentUser, allProducts, orders }) => {
  const sellerProducts = useMemo(() => allProducts.filter(p => p.sellerId === currentUser.id), [allProducts, currentUser.id]);
  
  const sellerOrders = useMemo(() => {
    return orders.filter(order => 
      order.items.some(item => {
        const product = allProducts.find(p => p.id === item.productId);
        return product?.sellerId === currentUser.id;
      })
    );
  }, [orders, allProducts, currentUser.id]);

  const totalRevenue = useMemo(() => {
    return sellerOrders
      .filter(o => o.status === 'Delivered')
      .reduce((acc, order) => acc + order.total, 0);
  }, [sellerOrders]);

  const totalOrders = sellerOrders.length;
  const totalProducts = sellerProducts.length;

  const salesByProduct = useMemo(() => {
    const sales: { [key: string]: number } = {};
    sellerOrders.forEach(order => {
      order.items.forEach(item => {
        const product = sellerProducts.find(p => p.id === item.productId);
        if (product) {
          if (!sales[product.name]) {
            sales[product.name] = 0;
          }
          sales[product.name] += item.quantity;
        }
      });
    });
    return Object.entries(sales)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);
  }, [sellerOrders, sellerProducts]);

  const salesByProductChartData = {
    labels: salesByProduct.map(p => p.name),
    data: salesByProduct.map(p => p.quantity),
  };

  const StatCard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Sales Analytics</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} />
        <StatCard title="Total Orders" value={totalOrders} />
        <StatCard title="Total Products" value={totalProducts} />
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Top Selling Products (by quantity)</h2>
        {salesByProduct.length > 0 ? (
          <AnalyticsChart data={salesByProductChartData.data} labels={salesByProductChartData.labels} />
        ) : (
          <p className="text-gray-500">No sales data available yet.</p>
        )}
      </div>
    </div>
  );
};

export default SellerAnalytics;
