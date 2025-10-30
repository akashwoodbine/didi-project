import React, { useState, useMemo } from 'react';
import { MenuIcon, SearchIcon, UserIcon, DashboardIcon, LogoutIcon, StoreIcon, CartIcon, BellIcon } from './icons/Icons';
import type { User, ClothingDepartment, Notification } from '../types';
import { useCart } from '../context/CartContext';

interface HeaderProps {
  onNavigate: (page: string, options?: { mode?: 'admin' | 'seller', category?: string, searchQuery?: string, department?: ClothingDepartment, clothingCategory?: string }) => void;
  currentUser: User | null;
  onLogout: () => void;
  notifications: Notification[];
  onMarkNotificationsRead: () => void;
}

const categories = ['Fashion', 'Handicraft', 'Food & Beverages', 'Home Decor', 'Clothing'];

const clothingCategories: Record<ClothingDepartment, string[]> = {
  Men: ['T-Shirts', 'Jeans', 'Shirts', 'Jackets'],
  Women: ['Tops', 'Sarees', 'Dresses', 'Kurtis'],
  Kids: ['T-Shirts', 'Frocks', 'Shorts', 'Jackets'],
};

const Header: React.FC<HeaderProps> = ({ onNavigate, currentUser, onLogout, notifications, onMarkNotificationsRead }) => {
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isFashionMenuOpen, setIsFashionMenuOpen] = useState(false);
  const [isNotificationMenuOpen, setIsNotificationMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { getCartItemCount } = useCart();
  const cartItemCount = getCartItemCount();

  const unreadNotificationCount = useMemo(() => {
    return notifications.filter(n => !n.read).length;
  }, [notifications]);

  const handleNotificationToggle = () => {
    setIsNotificationMenuOpen(!isNotificationMenuOpen);
    if (!isNotificationMenuOpen && unreadNotificationCount > 0) {
        onMarkNotificationsRead();
    }
  };
  
  const handleCategoryClick = (category: string) => {
    onNavigate('products', { category });
    setIsCategoryMenuOpen(false);
  };
  
  const handleClothingNavigate = (department: ClothingDepartment, clothingCategory?: string) => {
      onNavigate('products', { category: 'Clothing', department, clothingCategory });
      setIsFashionMenuOpen(false);
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() !== '') {
        onNavigate('products', { searchQuery: searchQuery.trim() });
        setSearchQuery(''); // Clear input after search
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-40">
      {/* Top Red Bar */}
      <div className="bg-[#D9232D] text-white text-center py-1 text-sm">
        <p>Products from SHGs - Free Shipping on Orders Above ₹500</p>
      </div>

      {/* Main Header */}
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigate('home')}>
            <img 
              src="https://storage.googleapis.com/aistudio-hub-generative-ai/user-assets/2024-07-25/50c4a92c-02fc-4b3f-8cae-a9b0c0ed1b0c.jpeg" 
              alt="Prerna An Inspiration Logo" 
              className="w-12 h-12 rounded-full object-cover"
            />
            <span className="text-2xl font-bold text-[#D9232D]">DIDI KI DUKAN</span>
          </div>

          {/* Search Bar */}
          <form className="hidden md:flex flex-grow max-w-xl" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search Products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-[#D9232D]"
            />
            <button type="submit" className="bg-[#D9232D] text-white px-4 rounded-r-md hover:bg-red-700 flex items-center justify-center">
              <SearchIcon />
            </button>
          </form>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-4">
             <button onClick={() => onNavigate('trackOrder')} className="text-gray-600 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100 transition">
                Track Order
            </button>
            {currentUser ? (
               <>
                <div className="relative">
                    <button onClick={handleNotificationToggle} className="relative p-2 text-gray-600 border border-transparent rounded-md hover:bg-gray-100 hover:border-gray-300 transition">
                        <BellIcon />
                        {unreadNotificationCount > 0 && (
                             <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                                {unreadNotificationCount}
                            </span>
                        )}
                    </button>
                    {isNotificationMenuOpen && (
                         <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-gray-200 rounded-md shadow-lg z-50">
                             <div className="p-3 font-bold border-b">Notifications</div>
                             <ul className="py-1 max-h-80 overflow-y-auto">
                                 {notifications.length > 0 ? notifications.map(n => (
                                     <li key={n.id} className={`text-sm text-gray-700 ${!n.read ? 'bg-blue-50' : ''}`}>
                                         <button
                                            onClick={() => {
                                                if (n.link) onNavigate(n.link);
                                                setIsNotificationMenuOpen(false);
                                            }}
                                            className="w-full text-left px-4 py-2 hover:bg-gray-100 disabled:hover:bg-transparent disabled:cursor-default"
                                            disabled={!n.link}
                                         >
                                            {n.message}
                                            <div className="text-xs text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                                         </button>
                                     </li>
                                 )) : <li className="px-4 py-3 text-sm text-gray-500 text-center">No notifications yet.</li>}
                             </ul>
                         </div>
                    )}
                </div>
                {currentUser.role === 'Admin' && (
                    <button onClick={() => onNavigate('adminDashboard')} className="flex items-center space-x-2 text-gray-600 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100 transition">
                      <DashboardIcon />
                      <span>Dashboard</span>
                    </button>
                )}
                {currentUser.role === 'Seller' && (
                    <button onClick={() => onNavigate('sellerDashboard')} className="flex items-center space-x-2 text-gray-600 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100 transition">
                      <StoreIcon />
                      <span>Seller Panel</span>
                    </button>
                )}
                <button onClick={onLogout} className="flex items-center space-x-2 text-gray-600 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100 transition">
                   <LogoutIcon />
                   <span>Logout</span>
                </button>
               </>
            ) : (
              <>
                <button onClick={() => onNavigate('login', { mode: 'seller' })} className="flex items-center space-x-2 text-gray-600 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100 transition">
                  <UserIcon />
                  <span>Login</span>
                </button>
                <button onClick={() => onNavigate('sellerInitialRegistration')} className="text-gray-600 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100 transition">
                  Sell
                </button>
              </>
            )}
            <button 
              onClick={() => onNavigate('cart')}
              className="relative flex items-center space-x-2 text-gray-600 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-100 transition"
              aria-label={`Shopping cart with ${cartItemCount} items`}
            >
              <CartIcon />
              <span>Cart</span>
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#D9232D] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="border-t border-gray-200">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="hidden md:flex items-center space-x-8 h-12">
            <div className="relative">
              <button 
                className="flex items-center space-x-2 font-medium text-gray-700"
                onClick={() => setIsCategoryMenuOpen(!isCategoryMenuOpen)}
              >
                <MenuIcon />
                <span>All Categories</span>
              </button>
              {isCategoryMenuOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setIsCategoryMenuOpen(false)}></div>
                  <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-200 rounded-md shadow-lg z-30">
                    <ul className="py-1">
                      {categories.map(category => (
                        <li key={category}>
                          <button
                            onClick={() => handleCategoryClick(category)}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            {category}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
            <div className="relative" onMouseEnter={() => setIsFashionMenuOpen(true)} onMouseLeave={() => setIsFashionMenuOpen(false)}>
                <a href="#" onClick={(e) => { e.preventDefault(); handleCategoryClick('Fashion') }} className="text-gray-600 hover:text-[#D9232D] font-medium transition-colors flex items-center">
                    Fashion & Clothing
                </a>
                {isFashionMenuOpen && (
                    <div className="absolute top-full left-0 pt-2">
                      <div className="w-auto bg-white border border-gray-200 rounded-md shadow-lg z-30 flex">
                          {(Object.keys(clothingCategories) as ClothingDepartment[]).map(dept => (
                              <div key={dept} className="p-4 border-r last:border-r-0">
                                  <h3 
                                      onClick={() => handleClothingNavigate(dept)}
                                      className="font-bold text-gray-800 mb-2 cursor-pointer hover:text-[#D9232D]"
                                  >
                                      {dept}
                                  </h3>
                                  <ul>
                                      {clothingCategories[dept].map(cat => (
                                          <li key={cat}>
                                              <button 
                                                  onClick={() => handleClothingNavigate(dept, cat)}
                                                  className="w-full text-left py-1 text-sm text-gray-700 hover:bg-gray-100 rounded px-2"
                                              >
                                                  {cat}
                                              </button>
                                          </li>
                                      ))}
                                  </ul>
                              </div>
                          ))}
                      </div>
                    </div>
                )}
            </div>
            <a href="#" onClick={(e) => { e.preventDefault(); handleCategoryClick('Handicraft') }} className="text-gray-600 hover:text-[#D9232D] font-medium transition-colors">Handicrafts</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleCategoryClick('Food & Beverages') }} className="text-gray-600 hover:text-[#D9232D] font-medium transition-colors">Food & Beverages</a>
            <a href="#" onClick={(e) => { e.preventDefault(); onNavigate('products');}} className="text-gray-600 hover:text-[#D9232D] font-medium transition-colors cursor-pointer">All Products</a>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;