import React, { useState } from 'react';
import type { User } from '../../types';
import { EyeIcon, EyeSlashIcon } from '../icons/Icons';

interface SellerInitialRegistrationProps {
  onRegister: (registrationData: Omit<User, 'id' | 'role' | 'payouts' | 'sellerStatus'> & { termsAccepted: boolean }) => Promise<void>;
}

const SellerInitialRegistration: React.FC<SellerInitialRegistrationProps> = ({ onRegister }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    termsAccepted: false,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData({ 
        ...formData, 
        [name]: type === 'checkbox' ? checked : value 
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    
    if (formData.password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
    }
    
    if (!formData.termsAccepted) {
        setError('You must agree to the Terms & Conditions to proceed.');
        return;
    }
    
    setLoading(true);
    try {
        const { confirmPassword, ...registrationData } = formData;
        await onRegister(registrationData);
    } catch (err) {
        setError((err as Error).message);
        setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Become a Seller - Step 1 of 2
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Create your account to get started.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 shadow-lg rounded-lg">
          <div className="space-y-4">
            <input name="name" type="text" required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Your Full Name" value={formData.name} onChange={handleChange}/>
            <input name="email" type="email" required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Email address" value={formData.email} onChange={handleChange}/>
            <div className="relative">
                <input name="password" type={showPassword ? 'text' : 'password'} required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Password (min. 8 characters)" value={formData.password} onChange={handleChange}/>
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                    {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
            </div>
            <div className="relative">
                <input name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} required className="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange}/>
                 <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700" aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}>
                    {showConfirmPassword ? <EyeSlashIcon /> : <EyeIcon />}
                </button>
            </div>
          </div>
          
          <div className="flex items-center">
            <input id="termsAccepted" name="termsAccepted" type="checkbox" checked={formData.termsAccepted} onChange={handleChange} className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded" />
            <label htmlFor="termsAccepted" className="ml-2 block text-sm text-gray-900">
              I agree to the <a href="#" className="font-medium text-[#D9232D] hover:text-red-700">Terms & Conditions</a>
            </label>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#D9232D] hover:bg-red-700 disabled:bg-red-300"
            >
              {loading ? 'Continuing...' : 'Continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SellerInitialRegistration;