import React, { useState, useEffect } from 'react';
import type { Product, ClothingDepartment } from '../types';
import StarRating from './StarRating';
import { useCart } from '../context/CartContext';
import { apiFetchProducts } from '../api/apiService';
import LoadingSpinner from './LoadingSpinner';

const categories = ['All Categories', 'Fashion', 'Handicraft', 'Food & Beverages', 'Home Decor', 'Clothing'];

const ProductCard: React.FC<{ product: Product, onClick: () => void }> = ({ product, onClick }) => {
  const { addToCart } = useCart();
  
  return (
  <div 
    className="bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden transition-transform transform hover:-translate-y-1 cursor-pointer"
    onClick={onClick}
    onKeyPress={(e) => e.key === 'Enter' && onClick()}
    tabIndex={0}
    role="button"
    aria-label={`View details for ${product.name}`}
  >
    <div className="relative">
      <img src={product.imageUrls[0]} alt={product.name} className="w-full h-64 object-cover" />
      {product.discount && (
        <div className="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">
          -{product.discount}%
        </div>
      )}
      <div className="absolute top-2 right-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
        {product.category}
      </div>
    </div>
    <div className="p-4">
      <h3 className="text-lg font-semibold text-gray-800 truncate">{product.name}</h3>
      <p className="text-sm text-gray-500 mt-1">Sold by: <span className="text-green-600 font-medium">{product.seller}</span></p>
      
      <div className="flex items-center mt-2">
        <StarRating rating={product.averageRating || 0} readOnly />
        <span className="text-xs text-gray-500 ml-2">({product.reviewCount || 0} reviews)</span>
      </div>

      <div className="flex items-baseline mt-2">
        <p className="text-xl font-bold text-gray-900">₹{product.price.toLocaleString('en-IN')}</p>
        {product.oldPrice && (
          <p className="text-sm text-gray-500 line-through ml-2">₹{product.oldPrice.toLocaleString('en-IN')}</p>
        )}
      </div>
      <button 
        className="mt-4 w-full bg-[#D9232D] text-white py-2 rounded-md font-semibold hover:bg-red-700 transition-colors" 
        onClick={(e) => {
          e.stopPropagation();
          addToCart(product, 1);
        }}
        aria-label={`Add ${product.name} to cart`}
        >
        Add to Cart
      </button>
    </div>
  </div>
)};

interface AllProductsProps {
  initialCategory?: string;
  searchQuery?: string;
  department?: ClothingDepartment;
  clothingCategory?: string;
  onProductSelect: (product: Product) => void;
  onNavigate: (page: string, options?: { category?: string }) => void;
}

const AllProducts: React.FC<AllProductsProps> = ({ initialCategory, searchQuery, department, clothingCategory, onProductSelect, onNavigate }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError('');
            const fetchedProducts = await apiFetchProducts(initialCategory, searchQuery, department, clothingCategory);
            setProducts(fetchedProducts);
        } catch (err) {
            setError('Failed to fetch products. Please try again later.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    fetchProducts();
  }, [initialCategory, searchQuery, department, clothingCategory]);
  
  const renderTitle = () => {
    if (searchQuery) {
      return (
        <div className="text-center mb-8">
          <h2 className="text-3xl font-light text-gray-900">Search Results</h2>
          <p className="text-gray-600 mt-2">Showing results for: <span className="font-semibold">"{searchQuery}"</span></p>
        </div>
      );
    }
    if (department) {
        let title = `${department}'s Products`;
        if (clothingCategory) {
            title = `${department}'s ${clothingCategory}`;
        }
       return <h2 className="text-4xl font-light text-center text-gray-900 mb-8">{title}</h2>;
    }
    return <h2 className="text-4xl font-light text-center text-gray-900 mb-8">{initialCategory || 'All Products'}</h2>;
  };

  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        {renderTitle()}
        <div className="flex justify-center space-x-2 md:space-x-4 mb-12 flex-wrap">
          {categories.map(category => (
            <button
              key={category}
              onClick={() => onNavigate('products', { category })}
              className={`px-4 py-2 text-sm md:text-base font-medium rounded-md border-2 transition-colors mt-2 ${
                initialCategory === category && !searchQuery && !department
                  ? 'bg-[#D9232D] text-white border-[#D9232D]'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        {loading ? (
            <div className="flex justify-center items-center h-64">
                <LoadingSpinner size={12}/>
            </div>
        ) : error ? (
            <p className="text-center text-red-500">{error}</p>
        ) : products.length === 0 ? (
            <p className="text-center text-gray-500">No products found matching your criteria.</p>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map(product => (
                <ProductCard key={product.id} product={product} onClick={() => onProductSelect(product)} />
              ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default AllProducts;