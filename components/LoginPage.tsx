import React, { useState, useEffect } from 'react';
import type { User } from '../types';
import { apiLogin } from '../api/apiService';
import { EyeIcon, EyeSlashIcon } from './icons/Icons';

interface LoginPageProps {
  onLogin: (user: User) => void;
  initialMode: 'admin' | 'seller';
  onNavigate: (page: string) => void;
  loginError: string;
  setLoginError: (error: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, initialMode, onNavigate, loginError, setLoginError }) => {
  const [activeTab, setActiveTab] = useState(initialMode);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setActiveTab(initialMode);
    setEmail('');
    setPassword('');
  }, [initialMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoading(true);
    try {
        const user = await apiLogin(email, password, activeTab);
        onLogin(user);
    } catch (err) {
        setLoginError((err as Error).message);
    } finally {
        setLoading(false);
    }
  };

  const tabStyles = {
    base: 'flex-1 py-3 text-center font-semibold transition-colors',
    active: 'text-red-600 border-b-2 border-red-600',
    inactive: 'text-gray-500 hover:text-gray-700'
  };

  return (
    <div className="min-h-full flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white p-8 shadow-lg rounded-lg">
            <div className="flex border-b border-gray-200 mb-6">
                <button
                    onClick={() => { setActiveTab('seller'); setLoginError(''); }}
                    className={`${tabStyles.base} ${activeTab === 'seller' ? tabStyles.active : tabStyles.inactive}`}
                >
                    Seller Sign In
                </button>
                 <button 
                    onClick={() => { setActiveTab('admin'); setLoginError(''); }}
                    className={`${tabStyles.base} ${activeTab === 'admin' ? 'text-gray-800 border-b-2 border-gray-800' : tabStyles.inactive}`}
                >
                    Admin
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <h2 className="text-xl font-bold text-center text-gray-900">
                {activeTab === 'seller' && 'Seller Sign In'}
                {activeTab === 'admin' && 'Admin Sign In'}
              </h2>
              <div className="rounded-md shadow-sm -space-y-px">
                <div>
                  <input id="email-address" name="email" type="email" autoComplete="email" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="relative">
                  <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
                   <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                        {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
                    </button>
                </div>
              </div>
              {loginError && <p className="text-red-500 text-sm text-center">{loginError}</p>}
              <div>
                <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#D9232D] hover:bg-red-700 disabled:bg-red-300">
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </div>
              {activeTab === 'seller' && (
                <p className="mt-4 text-center text-sm text-gray-600">
                    Don't have a seller account?{' '}
                    <button type="button" onClick={() => onNavigate('sellerInitialRegistration')} className="font-medium text-[#D9232D] hover:text-red-700">
                        Register here
                    </button>
                </p>
              )}
            </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;