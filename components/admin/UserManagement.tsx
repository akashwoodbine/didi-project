import React, { useState, useEffect } from 'react';
import type { User } from '../../types';
import { DeleteIcon } from '../icons/Icons';
import { apiAdminUpdateUser } from '../../api/apiService';

interface UserManagementProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const UserManagement: React.FC<UserManagementProps> = ({ users, setUsers }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (notification) {
      timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [notification]);

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
        // Note: This only updates local state. A real app would need an API call.
        setUsers(users.filter(u => u.id !== id));
        setNotification({ message: 'User removed from this view.', type: 'success' });
    }
  };
  
  const handleSellerStatusChange = async (userId: number, newStatus: User['sellerStatus'], extraData: Partial<User> = {}) => {
      const userToUpdate = users.find(u => u.id === userId);
      if (!userToUpdate) return;

      const updatedUser = { ...userToUpdate, sellerStatus: newStatus, ...extraData };
      
      setIsUpdating(true);
      try {
          await apiAdminUpdateUser(updatedUser);
          setUsers(users.map(u => (u.id === userId ? updatedUser : u)));
          setNotification({ message: `Seller status updated to ${newStatus}.`, type: 'success' });
      } catch (error) {
          setNotification({ message: 'Failed to update seller status.', type: 'error' });
      } finally {
          setIsUpdating(false);
          closeModal();
      }
  };
  
  const handleReject = (userId: number) => {
    const reason = prompt("Please provide a reason for rejecting this seller application:");
    if (reason && reason.trim() !== '') {
        handleSellerStatusChange(userId, 'Rejected', { rejectionReason: reason });
    } else if (reason !== null) {
        alert("A reason is required to reject an application.");
    }
  };
  
  const handleSuspend = (userId: number) => {
    if (window.confirm('Are you sure you want to suspend this seller? They will not be able to log in.')) {
        handleSellerStatusChange(userId, 'Suspended');
    }
  };

  const openModal = (user: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isUpdating) return;
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  const getStatusBadge = (status: User['sellerStatus']) => {
    switch (status) {
      case 'Approved': return <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-200 text-green-800">Approved</span>;
      case 'Pending Approval': return <span className="px-3 py-1 text-xs font-bold rounded-full bg-yellow-200 text-yellow-800">Pending Approval</span>;
      case 'Pending Info': return <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-200 text-blue-800">Pending Info</span>;
      case 'Rejected': return <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-200 text-red-800">Rejected</span>;
      case 'Suspended': return <span className="px-3 py-1 text-xs font-bold rounded-full bg-gray-500 text-white">Suspended</span>;
      default: return <span className="text-gray-400">—</span>;
    }
  };
  
  const SellerDetailsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
        <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-lg">
            <h2 className="text-2xl font-bold mb-4">Review Seller Application</h2>
            {selectedUser && (
                <>
                    <div className="space-y-3 text-gray-700">
                        <p><strong>Name:</strong> {selectedUser.name}</p>
                        <p><strong>Email:</strong> {selectedUser.email}</p>
                        <p><strong>Store Name:</strong> {selectedUser.storeName}</p>
                        <p><strong>Business Address:</strong> {selectedUser.businessAddress}</p>
                        <p><strong>Contact Number:</strong> {selectedUser.contactNumber}</p>
                        <p><strong>Business Type:</strong> {selectedUser.businessType}</p>
                        <p><strong>Tax ID:</strong> {selectedUser.taxId}</p>
                        <p><strong>Status:</strong> {getStatusBadge(selectedUser.sellerStatus)}</p>
                    </div>
                    {selectedUser.sellerStatus === 'Rejected' && (
                        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-sm"><strong>Rejection Reason:</strong> <span className="text-red-800">{selectedUser.rejectionReason}</span></p>
                        </div>
                    )}
                </>
            )}
            <div className="flex justify-end space-x-4 mt-8">
                <button onClick={closeModal} disabled={isUpdating} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50">Close</button>
                {selectedUser?.sellerStatus === 'Pending Approval' && (
                    <>
                        <button onClick={() => handleReject(selectedUser.id)} disabled={isUpdating} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">{isUpdating ? '...' : 'Reject'}</button>
                        <button onClick={() => handleSellerStatusChange(selectedUser.id, 'Approved', { rejectionReason: undefined })} disabled={isUpdating} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50">{isUpdating ? '...' : 'Approve'}</button>
                    </>
                )}
                 {selectedUser?.sellerStatus === 'Approved' && (
                    <button onClick={() => handleSuspend(selectedUser.id)} disabled={isUpdating} className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 disabled:opacity-50">{isUpdating ? '...' : 'Suspend'}</button>
                )}
                {selectedUser?.sellerStatus === 'Suspended' && (
                    <button onClick={() => handleSellerStatusChange(selectedUser.id, 'Approved')} disabled={isUpdating} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50">{isUpdating ? '...' : 'Re-activate'}</button>
                )}
                {selectedUser?.sellerStatus === 'Rejected' && (
                    <button onClick={() => handleSellerStatusChange(selectedUser.id, 'Pending Approval')} disabled={isUpdating} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50">{isUpdating ? '...' : 'Re-review'}</button>
                )}
            </div>
        </div>
    </div>
  );

  return (
    <div className="p-8">
      {notification && (
        <div className={`fixed top-24 right-8 z-50 p-4 rounded-lg shadow-xl text-white transition-opacity duration-300 ${notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'}`}>
          {notification.message}
        </div>
      )}
      {isModalOpen && <SellerDetailsModal />}
      <h1 className="text-3xl font-bold mb-6 text-gray-800">User Management</h1>
      <div className="bg-white shadow-md rounded-lg overflow-x-auto">
        <table className="w-full table-auto">
          <thead>
            <tr className="bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">Name</th>
              <th className="py-3 px-6 text-left">Email / Store</th>
              <th className="py-3 px-6 text-center">Role</th>
              <th className="py-3 px-6 text-center">Status</th>
              <th className="py-3 px-6 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {users.map(user => (
              <tr key={user.id} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left">{user.name}</td>
                <td className="py-3 px-6 text-left">
                  <div>{user.email}</div>
                  {user.role === 'Seller' && <div className="text-xs text-gray-500">{user.storeName}</div>}
                </td>
                <td className="py-3 px-6 text-center">{user.role}</td>
                <td className="py-3 px-6 text-center">
                  {user.role === 'Seller' ? getStatusBadge(user.sellerStatus) : <span className="text-gray-400">—</span>}
                </td>
                <td className="py-3 px-6 text-center">
                  <div className="flex item-center justify-center space-x-4">
                    {user.role === 'Seller' && (
                       <button onClick={() => openModal(user)} className="bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-md hover:bg-gray-300">
                        View Details
                      </button>
                    )}
                    <button onClick={() => handleDelete(user.id)} className="text-gray-500 hover:text-red-500" title="Delete User">
                      <DeleteIcon />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
