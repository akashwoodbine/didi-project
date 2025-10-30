import React, { useMemo, useState, useEffect } from 'react';
import type { Order, Product, User, CourierService } from '../../types';
import { apiSellerFetchShippingOptions, apiSellerUpdateOrderShipment, apiSellerUpdateOrderStatus } from '../../api/apiService';

interface ShipmentModalProps {
    order: Order;
    couriers: CourierService[];
    onClose: () => void;
    onSave: (orderId: string, trackingId: string, courierService: string) => void;
    isSaving: boolean;
}

const ShipmentModal: React.FC<ShipmentModalProps> = ({ order, couriers, onClose, onSave, isSaving }) => {
    const [trackingId, setTrackingId] = useState('');
    const [courierService, setCourierService] = useState(couriers[0]?.name || '');

    const handleSave = () => {
        if (trackingId.trim() && courierService) {
            onSave(order.id, trackingId, courierService);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Update Shipment Details</h2>
                <p className="text-sm text-gray-600 mb-4">For Order: <span className="font-semibold">{order.id}</span></p>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Courier Service</label>
                        <select
                            value={courierService}
                            onChange={e => setCourierService(e.target.value)}
                            className="mt-1 w-full p-2 border rounded-md"
                        >
                            {couriers.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Tracking ID</label>
                        <input
                            type="text"
                            value={trackingId}
                            onChange={e => setTrackingId(e.target.value)}
                            className="mt-1 w-full p-2 border rounded-md"
                            placeholder="Enter tracking ID"
                        />
                    </div>
                </div>
                <div className="flex justify-end space-x-4 mt-6">
                    <button onClick={onClose} disabled={isSaving} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50">Cancel</button>
                    <button onClick={handleSave} disabled={isSaving || !trackingId.trim()} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700 disabled:opacity-50">
                        {isSaving ? 'Saving...' : 'Mark as Shipped'}
                    </button>
                </div>
            </div>
        </div>
    );
};


interface DeliveryManagementProps {
  currentUser: User;
  allProducts: Product[];
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
}

const DeliveryManagement: React.FC<DeliveryManagementProps> = ({ currentUser, allProducts, orders, setOrders }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [couriers, setCouriers] = useState<CourierService[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState('');
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  
  useEffect(() => {
      const fetchCouriers = async () => {
          const options = await apiSellerFetchShippingOptions();
          setCouriers(options.couriers);
      };
      fetchCouriers();
  }, []);
  
  useEffect(() => {
      if (notification) {
          const timer = setTimeout(() => setNotification(''), 3000);
          return () => clearTimeout(timer);
      }
  }, [notification]);

  const sellerOrders = useMemo(() => {
    return orders.filter(order => 
      order.items.some(item => {
        const product = allProducts.find(p => p.id === item.productId);
        return product?.sellerId === currentUser.id;
      })
    ).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [orders, allProducts, currentUser.id]);
  
  const openShipmentModal = (order: Order) => {
      setSelectedOrder(order);
      setIsModalOpen(true);
  };
  
  const closeShipmentModal = () => {
      if (isSaving) return;
      setSelectedOrder(null);
      setIsModalOpen(false);
  };
  
  const handleSaveShipment = async (orderId: string, trackingId: string, courierService: string) => {
      setIsSaving(true);
      try {
          const updatedOrder = await apiSellerUpdateOrderShipment(orderId, trackingId, courierService);
          setOrders(prevOrders => prevOrders.map(o => o.id === orderId ? updatedOrder : o));
          setNotification(`Order ${orderId} has been marked as shipped.`);
          closeShipmentModal();
      } catch (error) {
          console.error("Failed to update shipment", error);
      } finally {
          setIsSaving(false);
      }
  };
  
  const handleMarkAsDelivered = async (orderId: string) => {
    setUpdatingStatusId(orderId);
    try {
        const updatedOrder = await apiSellerUpdateOrderStatus(orderId, 'Delivered');
        setOrders(prevOrders => prevOrders.map(o => o.id === orderId ? updatedOrder : o));
        setNotification(`Order ${orderId} marked as delivered.`);
    } catch (error) {
        console.error("Failed to mark as delivered", error);
    } finally {
        setUpdatingStatusId(null);
    }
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
      {isModalOpen && selectedOrder && <ShipmentModal order={selectedOrder} couriers={couriers} onClose={closeShipmentModal} onSave={handleSaveShipment} isSaving={isSaving} />}
      {notification && (
          <div className="fixed top-24 right-8 z-50 p-4 rounded-lg shadow-xl text-white bg-green-500">
              {notification}
          </div>
      )}
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Delivery Management</h1>

      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <h2 className="text-xl font-bold text-gray-800 p-4 border-b">Order Fulfillment Workflow</h2>
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Order ID</th>
              <th className="py-3 px-6 text-left">Customer</th>
              <th className="py-3 px-6 text-left">Tracking Info</th>
              <th className="py-3 px-6 text-center">Status</th>
              <th className="py-3 px-6 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {sellerOrders.map(order => (
              <tr key={order.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">
                    <div className="font-medium">{order.id}</div>
                    <div className="text-xs text-gray-500">{order.date}</div>
                </td>
                <td className="py-3 px-6 text-left">{order.customer}</td>
                <td className="py-3 px-6 text-left">
                  {order.trackingId ? (
                      <div>
                          <div className="font-semibold">{order.courierService}</div>
                          <div className="text-xs text-gray-500">{order.trackingId}</div>
                      </div>
                  ) : <span className="text-gray-400 text-xs">Not Shipped</span>}
                </td>
                <td className="py-3 px-6 text-center">
                    <span className={`py-1 px-3 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {order.status}
                    </span>
                </td>
                <td className="py-3 px-6 text-center">
                    {order.status === 'Processing' && (
                        <button
                            onClick={() => openShipmentModal(order)}
                            className="bg-blue-500 text-white text-xs font-semibold py-1 px-3 rounded-md hover:bg-blue-600 transition-colors"
                        >
                            Update Shipment
                        </button>
                    )}
                     {order.status === 'Shipped' && (
                        <button
                            onClick={() => handleMarkAsDelivered(order.id)}
                            disabled={updatingStatusId === order.id}
                            className="bg-green-500 text-white text-xs font-semibold py-1 px-3 rounded-md hover:bg-green-600 transition-colors disabled:opacity-50"
                        >
                            {updatingStatusId === order.id ? '...' : 'Mark Delivered'}
                        </button>
                    )}
                     {order.status !== 'Processing' && order.status !== 'Shipped' && (
                        <span className="text-gray-400 text-xs">—</span>
                    )}
                </td>
              </tr>
            ))}
            {sellerOrders.length === 0 && (
                <tr>
                    <td colSpan={6} className="text-center py-6 text-gray-500">You have no orders to display.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DeliveryManagement;