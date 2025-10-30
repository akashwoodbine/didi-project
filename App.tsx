import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Categories from './components/Categories';
import AllProducts from './components/AllProducts';
import Empower from './components/Empower';
import About from './components/About';
import Footer from './components/Footer';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/admin/AdminDashboard';
import SellerDashboard from './components/seller/SellerDashboard';
import ProductDetailPage from './components/ProductDetailPage';
import SellerInitialRegistration from './components/seller/SellerInitialRegistration';
import SellerDetailedInfoPage from './components/seller/SellerDetailedInfoPage';
import CartPage from './components/CartPage';
import CheckoutPage from './components/CheckoutPage';
import OrderSuccessPage from './components/OrderSuccessPage';
import TrackOrderPage from './components/TrackOrderPage';
import { apiRegisterSeller, apiSubmitSellerDetails, apiFetchNotifications, apiMarkNotificationsAsRead } from './api/apiService';
import type { Product, User, ClothingDepartment, Notification } from './types';
import { useCart } from './context/CartContext';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginMode, setLoginMode] = useState<'admin' | 'seller'>('seller');
  const [initialCategory, setInitialCategory] = useState('All Categories');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [currentSearchQuery, setCurrentSearchQuery] = useState('');
  const [loginError, setLoginError] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState<ClothingDepartment | undefined>(undefined);
  const [selectedClothingCategory, setSelectedClothingCategory] = useState<string | undefined>(undefined);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [initialAdminPage, setInitialAdminPage] = useState<string | undefined>(undefined);
  const [initialSellerPage, setInitialSellerPage] = useState<string | undefined>(undefined);
  
  const { clearCart } = useCart();

  useEffect(() => {
    const fetchNotifications = async () => {
        if (currentUser) {
            const userNotifications = await apiFetchNotifications(currentUser.id);
            setNotifications(userNotifications);
        } else {
            setNotifications([]);
        }
    };
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000); // Poll for new notifications
    return () => clearInterval(interval);
  }, [currentUser]);
  
  const handleMarkNotificationsRead = async () => {
      if (currentUser) {
          const updatedNotifications = await apiMarkNotificationsAsRead(currentUser.id);
          setNotifications(updatedNotifications);
      }
  };


  const navigate = (page: string, options?: { mode?: 'admin' | 'seller', category?: string, product?: Product, productId?: number, searchQuery?: string, department?: ClothingDepartment, clothingCategory?: string, orderId?: string }) => {
    setLoginError('');

    if (page.includes(':')) {
        const [mainPage, subPage] = page.split(':');
        if (mainPage === 'adminDashboard') {
            setInitialAdminPage(subPage);
            setCurrentPage('adminDashboard');
        } else if (mainPage === 'sellerDashboard') {
            setInitialSellerPage(subPage);
            setCurrentPage('sellerDashboard');
        } else {
            setCurrentPage(mainPage); // Fallback
        }
        return;
    }

    if (page === 'adminDashboard') setInitialAdminPage(undefined);
    if (page === 'sellerDashboard') setInitialSellerPage(undefined);

    if (page === 'login') {
      setLoginMode(options?.mode || 'seller');
    }
    if (page === 'products') {
        setCurrentSearchQuery(options?.searchQuery || '');
        setInitialCategory(options?.category || 'All Categories');
        setSelectedDepartment(options?.department);
        setSelectedClothingCategory(options?.clothingCategory);

        if (options?.searchQuery) {
             setInitialCategory('All Categories');
             setSelectedDepartment(undefined);
             setSelectedClothingCategory(undefined);
        }
    }
    if (page === 'productDetail' && options?.productId) {
        setSelectedProductId(options.productId);
    }
    if (page === 'orderSuccess' && options?.orderId) {
        setLastOrderId(options.orderId);
    }
    setCurrentPage(page);
  };

  const handleLogin = (user: User) => {
    setLoginError('');

    if (user.role === 'Admin') {
      setCurrentUser(user);
      navigate('adminDashboard');
      return;
    }

    if (user.role === 'Seller') {
      switch (user.sellerStatus) {
        case 'Approved':
          setCurrentUser(user);
          navigate('sellerDashboard');
          break;
        case 'Pending Info':
          setCurrentUser(user);
          navigate('sellerDetailedInfo');
          break;
        case 'Pending Approval':
          setLoginError('Your seller account is pending approval from an administrator.');
          break;
        case 'Rejected':
          const reason = user.rejectionReason || 'Please contact support for more information.';
          setLoginError(`Your seller application has been rejected. Reason: ${reason}`);
          break;
        case 'Suspended':
          setLoginError('Your seller account has been suspended. Please contact support.');
          break;
        default:
          setLoginError('Your account is not active. Please contact support.');
          break;
      }
    }
  };
  
  const handleInitialRegistration = async (registrationData: Omit<User, 'id' | 'role' | 'payouts' | 'sellerStatus'> & { termsAccepted: boolean }) => {
      const newUser = await apiRegisterSeller(registrationData);
      setCurrentUser(newUser);
      navigate('sellerDetailedInfo');
  };

  const handleDetailedInfoSubmit = async (detailedData: Pick<User, 'storeName' | 'businessAddress' | 'contactNumber' | 'businessType' | 'taxId'>) => {
      if (!currentUser) return;
      await apiSubmitSellerDetails(currentUser.id, detailedData);
      setCurrentUser(null);
      navigate('pendingApproval');
  };
  
  const handleUpdateUser = (updatedUser: User) => {
      if (currentUser && currentUser.id === updatedUser.id) {
          setCurrentUser(updatedUser);
      }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    clearCart();
    navigate('home');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <>
            <Hero onNavigate={navigate} />
            <Categories onNavigate={navigate} />
            <Empower />
            <About />
          </>
        );
      case 'products':
        return <AllProducts 
                  initialCategory={initialCategory} 
                  searchQuery={currentSearchQuery}
                  department={selectedDepartment}
                  clothingCategory={selectedClothingCategory}
                  onNavigate={navigate}
                  onProductSelect={(product) => navigate('productDetail', { productId: product.id })}
                />;
      case 'productDetail':
        if (!selectedProductId) return <AllProducts onNavigate={navigate} onProductSelect={(product) => navigate('productDetail', { productId: product.id })} />;
        return <ProductDetailPage
                  productId={selectedProductId}
                  onNavigateBack={() => navigate('products')}
               />;
      case 'cart':
        return <CartPage onNavigate={navigate} />;
      case 'checkout':
        return <CheckoutPage onOrderSuccess={(orderId) => navigate('orderSuccess', { orderId })} />;
      case 'orderSuccess':
        return <OrderSuccessPage orderId={lastOrderId} onNavigate={navigate} />;
       case 'trackOrder':
        return <TrackOrderPage />;
      case 'login':
        return <LoginPage onLogin={handleLogin} initialMode={loginMode} onNavigate={navigate} loginError={loginError} setLoginError={setLoginError} />;
      case 'sellerInitialRegistration':
        return <SellerInitialRegistration onRegister={handleInitialRegistration} />;
      case 'sellerDetailedInfo':
        return <SellerDetailedInfoPage onSubmit={handleDetailedInfoSubmit} />;
      case 'pendingApproval':
        return (
            <div className="text-center py-20">
                <h2 className="text-3xl font-bold text-gray-800">Application Submitted!</h2>
                <p className="text-gray-600 mt-4">Thank you for submitting your details. Your seller account is currently under review by our administrators.</p>
                <button onClick={() => navigate('home')} className="mt-8 bg-[#D9232D] text-white font-bold py-3 px-8 rounded hover:bg-red-700">
                    Back to Homepage
                </button>
            </div>
        );
      case 'adminDashboard':
        if (currentUser?.role !== 'Admin') {
          return <LoginPage onLogin={handleLogin} initialMode="admin" onNavigate={navigate} loginError={loginError} setLoginError={setLoginError}/>;
        }
        return <AdminDashboard initialPage={initialAdminPage} />;
      case 'sellerDashboard':
         if (currentUser?.role !== 'Seller' || currentUser.sellerStatus !== 'Approved') {
            return <LoginPage onLogin={handleLogin} initialMode="seller" onNavigate={navigate} loginError={loginError} setLoginError={setLoginError}/>;
        }
        return <SellerDashboard currentUser={currentUser} onUpdateUser={handleUpdateUser} initialPage={initialSellerPage} />;
      default:
        return (
          <>
            <Hero onNavigate={navigate} />
            <Categories onNavigate={navigate} />
            <Empower />
            <About />
          </>
        );
    }
  };

  return (
    <div className="App bg-white min-h-screen flex flex-col">
      <Header 
        onNavigate={navigate} 
        currentUser={currentUser} 
        onLogout={handleLogout} 
        notifications={notifications}
        onMarkNotificationsRead={handleMarkNotificationsRead}
      />
      <main className="flex-grow">
        {renderPage()}
      </main>
      <Footer />
    </div>
  );
}

export default App;