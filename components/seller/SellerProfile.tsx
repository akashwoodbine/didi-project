import React, { useState, useEffect } from 'react';
import type { User } from '../../types';
import { apiSellerUpdateProfile } from '../../api/apiService';

interface SellerProfileProps {
  currentUser: User;
  onUpdateUser: (user: User) => void;
}

const SellerProfile: React.FC<SellerProfileProps> = ({ currentUser, onUpdateUser }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<User>>({});
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState('');


  useEffect(() => {
    setFormData({
      storeName: currentUser.storeName || '',
      businessAddress: currentUser.businessAddress || '',
      contactNumber: currentUser.contactNumber || '',
      businessType: currentUser.businessType || 'Sole Proprietorship',
      taxId: currentUser.taxId || '',
      warehouseAddress: currentUser.warehouseAddress || '',
    });
  }, [currentUser, isEditing]);
  
  useEffect(() => {
      if (notification) {
          const timer = setTimeout(() => setNotification(''), 3000);
          return () => clearTimeout(timer);
      }
  }, [notification]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };
  
  const handleSaveChanges = async () => {
      setIsSaving(true);
      try {
          const updatedUser = await apiSellerUpdateProfile(currentUser.id, formData);
          onUpdateUser(updatedUser);
          setIsEditing(false);
          setNotification('Profile updated successfully!');
      } catch (error) {
          // In a real app, show a proper error message
          console.error("Failed to save profile", error);
      } finally {
          setIsSaving(false);
      }
  }
  
  const handleUpdatePassword = (e: React.FormEvent) => {
      e.preventDefault();
      setPasswordMessage({ type: '', text: '' });
      if (passwordData.newPassword !== passwordData.confirmPassword) {
          setPasswordMessage({ type: 'error', text: 'New passwords do not match.' });
          return;
      }
      if (passwordData.newPassword.length < 8) {
          setPasswordMessage({ type: 'error', text: 'Password must be at least 8 characters long.' });
          return;
      }
      // TODO: Add real password verification here. For now, we simulate success.
      setPasswordMessage({ type: 'success', text: 'Password updated successfully!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
  }

  const InfoRow: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
    <div className="grid grid-cols-3 gap-4 py-3">
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="text-sm text-gray-900 col-span-2">{value || 'Not provided'}</dd>
    </div>
  );

  return (
    <div className="p-8">
       {notification && (
                <div className="fixed top-24 right-8 z-50 p-4 rounded-lg shadow-xl text-white bg-green-500">
                    {notification}
                </div>
       )}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Profile & Settings</h1>
        {!isEditing ? (
            <button onClick={() => setIsEditing(true)} className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-800">
                Edit Profile
            </button>
        ) : (
            <div className="space-x-4">
                <button onClick={() => setIsEditing(false)} disabled={isSaving} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 disabled:opacity-50">Cancel</button>
                <button onClick={handleSaveChanges} disabled={isSaving} className="px-4 py-2 bg-[#D9232D] text-white rounded hover:bg-red-700 disabled:opacity-50">
                    {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        )}
      </div>

      <div className="bg-white shadow-md rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-800 border-b pb-4 mb-4">Business & Shipping Information</h2>
        {isEditing ? (
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Store Name</label>
                    <input type="text" name="storeName" value={formData.storeName} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Business Address</label>
                    <textarea name="businessAddress" value={formData.businessAddress} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md" rows={3}/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Warehouse/Pickup Address</label>
                    <textarea name="warehouseAddress" value={formData.warehouseAddress} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md" rows={3} placeholder="The address from where products will be dispatched."/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                    <input type="text" name="contactNumber" value={formData.contactNumber} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Business Type</label>
                    <select name="businessType" value={formData.businessType} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md">
                        <option>Sole Proprietorship</option>
                        <option>Partnership</option>
                        <option>Private Limited</option>
                        <option>Other</option>
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Tax ID (GSTIN)</label>
                    <input type="text" name="taxId" value={formData.taxId} onChange={handleChange} className="mt-1 w-full p-2 border rounded-md"/>
                </div>
            </div>
        ) : (
            <dl className="divide-y divide-gray-200">
                <InfoRow label="Store Name" value={currentUser.storeName} />
                <InfoRow label="Business Address" value={currentUser.businessAddress} />
                <InfoRow label="Warehouse/Pickup Address" value={currentUser.warehouseAddress} />
                <InfoRow label="Contact Number" value={currentUser.contactNumber} />
                <InfoRow label="Business Type" value={currentUser.businessType} />
                <InfoRow label="Tax ID" value={currentUser.taxId} />
            </dl>
        )}
      </div>
      
      <div className="bg-white shadow-md rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 border-b pb-4 mb-4">Account Security</h2>
        <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
            <div>
                <label className="block text-sm font-medium text-gray-700">Current Password</label>
                <input type="password" name="currentPassword" value={passwordData.currentPassword} onChange={handlePasswordChange} className="mt-1 w-full p-2 border rounded-md" required />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">New Password</label>
                <input type="password" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordChange} className="mt-1 w-full p-2 border rounded-md" required />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                <input type="password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange} className="mt-1 w-full p-2 border rounded-md" required />
            </div>
            {passwordMessage.text && (
                 <p className={`text-sm ${passwordMessage.type === 'error' ? 'text-red-500' : 'text-green-600'}`}>
                    {passwordMessage.text}
                 </p>
            )}
            <div>
                <button type="submit" className="px-4 py-2 bg-gray-700 text-white rounded-md hover:bg-gray-800">
                    Change Password
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default SellerProfile;