import React, { useState } from 'react';
import type { User } from '../../types';

interface SellerDetailedInfoPageProps {
  onSubmit: (detailedData: Pick<User, 'storeName' | 'businessAddress' | 'contactNumber' | 'businessType' | 'taxId'>) => Promise<void>;
}

const SellerDetailedInfoPage: React.FC<SellerDetailedInfoPageProps> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    storeName: '',
    businessAddress: '',
    contactNumber: '',
    businessType: 'Sole Proprietorship' as User['businessType'],
    taxId: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.storeName || !formData.businessAddress || !formData.contactNumber || !formData.taxId) {
        setError('All fields are required.');
        return;
    }

    if (!/^\d{10}$/.test(formData.contactNumber)) {
        setError('Please enter a valid 10-digit contact number.');
        return;
    }

    setLoading(true);
    try {
        await onSubmit(formData);
    } catch (err) {
        setError('Failed to submit details. Please try again.');
        setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Seller Information - Step 2 of 2
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Please provide your business details for review.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 shadow-lg rounded-lg">
          <div className="space-y-4">
            <input
              name="storeName"
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
              placeholder="Store Name"
              value={formData.storeName}
              onChange={handleChange}
            />
            <textarea
              name="businessAddress"
              required
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
              placeholder="Business Address"
              value={formData.businessAddress}
              onChange={handleChange}
            />
             <input
              name="contactNumber"
              type="tel"
              required
              className="w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
              placeholder="10-digit Contact Number"
              value={formData.contactNumber}
              onChange={handleChange}
            />
            <select
                name="businessType"
                required
                className="w-full px-3 py-2 border border-gray-300 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
                value={formData.businessType}
                onChange={handleChange}
            >
                <option>Sole Proprietorship</option>
                <option>Partnership</option>
                <option>Private Limited</option>
                <option>Other</option>
            </select>
             <input
              name="taxId"
              type="text"
              required
              className="w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-red-500 focus:border-red-500"
              placeholder="Tax ID (e.g., GSTIN)"
              value={formData.taxId}
              onChange={handleChange}
            />
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#D9232D] hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-red-300"
            >
              {loading ? 'Submitting...' : 'Submit for Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SellerDetailedInfoPage;
