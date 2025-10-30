import React, { useMemo, useState } from 'react';
import type { Product, Order, User } from '../../types';
import { AlertIcon, OrderIcon, EditIcon } from '../icons/Icons';

interface StockManagementProps {
  currentUser: User;
  allProducts: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  orders: Order[];
}

const StockManagement: React.FC<StockManagementProps> = ({ currentUser, allProducts, setProducts, orders }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [newStock, setNewStock] = useState(0);


  const approvedSellerProducts = useMemo(() => {
    return allProducts.filter(p => p.sellerId === currentUser.id && p.approved);
  }, [allProducts, currentUser.id]);

  const lowStockProducts = useMemo(() => {
    return approvedSellerProducts.filter(p => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10));
  }, [approvedSellerProducts]);
  
  const outOfStockProducts = useMemo(() => {
    return approvedSellerProducts.filter(p => p.stock === 0);
  }, [approvedSellerProducts]);

  const pendingOrders = useMemo(() => {
      return orders.filter(order =>
          order.status === 'Processing' &&
          order.items.some(item =>
              approvedSellerProducts.some(p => p.id === item.productId)
          )
      );
  }, [orders, approvedSellerProducts]);
  
  const openStockModal = (product: Product) => {
    setSelectedProduct(product);
    setNewStock(product.stock);
    setIsModalOpen(true);
  };

  const closeStockModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
    setNewStock(0);
  };

  const handleStockUpdate = () => {
    if (selectedProduct) {
        setProducts(allProducts.map(p => 
            p.id === selectedProduct.id ? { ...p, stock: newStock } : p
        ));
    }
    closeStockModal();
  };

  const getStockStatus = (product: Product) => {
    if (product.stock === 0) {
      return <span className="px-2 py-1 text-xs font-semibold text-red-800 bg-red-200 rounded-full">Out of Stock</span>;
    }
    if (product.stock <= (product.lowStockThreshold || 10)) {
      return <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-200 rounded-full">Low Stock</span>;
    }
    return <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded-full">In Stock</span>;
  };

  const AlertCard: React.FC<{ title: string, count: number, icon: React.ReactNode, children: React.ReactNode }> = ({ title, count, icon, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-sm font-medium text-gray-500">{title}</h3>
          <p className="mt-2 text-3xl font-bold text-gray-900">{count}</p>
        </div>
        <div className="p-2 bg-gray-100 rounded-md">
          {icon}
        </div>
      </div>
      <div className="mt-4">
        {children}
      </div>
    </div>
  );
  
  const StockModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4">Update Stock</h2>
            <p className="text-sm text-gray-600 mb-4">Product: <span className="font-semibold">{selectedProduct?.name}</span></p>
            <div>
                <label htmlFor="stock-input" className="block text-sm font-medium text-gray-700">New Stock Quantity</label>
                <input
                    id="stock-input"
                    type="number"
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="mt-1 w-full p-2 border rounded-md"
                    min="0"
                />
            </div>
            <div className="flex justify-end space-x-4 mt-6">
                <button onClick={closeStockModal} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                <button onClick={handleStockUpdate} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700">Update</button>
            </div>
        </div>
    </div>
  );

  return (
    <div className="p-8">
      {isModalOpen && <StockModal />}
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Stock & Inventory</h1>
      
      {/* Alerts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <AlertCard title="Low Stock Items" count={lowStockProducts.length} icon={<AlertIcon />}>
            {lowStockProducts.length > 0 ? (
                <ul className="text-sm text-gray-700 space-y-1">
                    {lowStockProducts.map(p => <li key={p.id}><strong>{p.name}:</strong> {p.stock} remaining</li>)}
                </ul>
            ) : <p className="text-sm text-gray-500">All products are well-stocked.</p>}
        </AlertCard>
        <AlertCard title="New Orders to Process" count={pendingOrders.length} icon={<OrderIcon />}>
            {pendingOrders.length > 0 ? (
                 <p className="text-sm text-gray-700">You have new orders awaiting fulfillment. Go to "My Orders" to view details.</p>
            ) : <p className="text-sm text-gray-500">No new orders to process.</p>}
        </AlertCard>
      </div>

      {/* Inventory Table */}
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <h2 className="text-xl font-bold text-gray-800 p-4 border-b">Approved Product Inventory</h2>
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Product Name</th>
              <th className="py-3 px-6 text-center">Current Stock</th>
              <th className="py-3 px-6 text-center">Status</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {approvedSellerProducts.map(product => (
              <tr key={product.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">{product.name}</td>
                <td className="py-3 px-6 text-center font-bold">{product.stock}</td>
                <td className="py-3 px-6 text-center">{getStockStatus(product)}</td>
                <td className="py-3 px-6 text-center">
                    <button onClick={() => openStockModal(product)} className="text-gray-500 hover:text-purple-500" title="Quick update stock">
                      <EditIcon />
                    </button>
                </td>
              </tr>
            ))}
             {approvedSellerProducts.length === 0 && (
                <tr>
                    <td colSpan={4} className="text-center py-6 text-gray-500">You have no admin-approved products to display.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StockManagement;
