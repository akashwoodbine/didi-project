import React, { useState, useEffect } from 'react';
import type { Product, Review, SizeChart } from '../types';
import StarRating from './StarRating';
import { useCart } from '../context/CartContext';
import { apiFetchProductById, apiAddReview } from '../api/apiService';
import LoadingSpinner from './LoadingSpinner';
import { WhatsAppIcon } from './icons/Icons';

interface ProductDetailPageProps {
  productId: number;
  onNavigateBack: () => void;
}

const DetailRow: React.FC<{ label: string; value?: string | React.ReactNode; className?: string }> = ({ label, value, className }) => (
    value ? (
        <div className={`flex justify-between py-2 border-b ${className}`}>
            <dt className="text-sm font-medium text-gray-500">{label}</dt>
            <dd className="text-sm text-gray-900 text-right">{value}</dd>
        </div>
    ) : null
);

// New Size Chart Modal Component
const SizeChartModal: React.FC<{ charts: SizeChart[], onClose: () => void }> = ({ charts, onClose }) => {
    const [activeTab, setActiveTab] = useState(0);

    const renderChartContent = (chart: SizeChart) => {
        const isPdf = chart.fileName.toLowerCase().endsWith('.pdf');
        if (isPdf) {
            return <a href={chart.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View PDF Size Chart</a>;
        }
        return <img src={chart.fileUrl} alt={`${chart.category} size chart`} className="w-full h-auto object-contain rounded-md" />;
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 text-2xl">&times;</button>
                <h2 className="text-2xl font-bold mb-4">Size Charts</h2>
                {charts.length > 1 && (
                    <div className="border-b mb-4">
                        <nav className="-mb-px flex space-x-6">
                            {charts.map((chart, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActiveTab(index)}
                                    className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === index ? 'border-red-500 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
                                >
                                    {chart.category}'s Chart
                                </button>
                            ))}
                        </nav>
                    </div>
                )}
                <div className="max-h-[60vh] overflow-y-auto">
                    {renderChartContent(charts[activeTab])}
                </div>
            </div>
        </div>
    );
};


const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId, onNavigateBack }) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [formError, setFormError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isSizeChartModalOpen, setIsSizeChartModalOpen] = useState(false);
  const { addToCart } = useCart();
  
  useEffect(() => {
    const fetchProductData = async () => {
        try {
            setLoading(true);
            setError('');
            const { product: fetchedProduct, reviews: fetchedReviews } = await apiFetchProductById(productId);
            setProduct(fetchedProduct);
            setReviews(fetchedReviews);
        } catch (err) {
            setError('Failed to load product details.');
        } finally {
            setLoading(false);
        }
    };
    fetchProductData();
  }, [productId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim().length < 10) {
      setFormError('Please write a comment of at least 10 characters.');
      return;
    }
    if (!product) return;

    const newReview = await apiAddReview({
        productId: product.id,
        rating: newRating,
        comment: newComment,
        userName: 'Anonymous' // Since customers don't log in
    });

    setReviews(prevReviews => [newReview, ...prevReviews]);
    setNewRating(5);
    setNewComment('');
    setFormError('');
  };
  
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!product) return;
    const value = parseInt(e.target.value, 10);
    if (value > 0 && value <= product.stock) {
      setQuantity(value);
    }
  };
  
  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
  };
  
  const handleShare = () => {
    if (!product) return;

    const productUrl = `https://didi-ki-dukan.com/product/${product.id}`;
    const message = `Check out this amazing product: ${product.name} for just ₹${product.price.toLocaleString('en-IN')}! You can find it here: ${productUrl}`;
    
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  if (loading) {
      return <div className="flex justify-center items-center h-[60vh]"><LoadingSpinner size={16} /></div>;
  }
  
  if (error || !product) {
      return <div className="text-center py-20 text-red-500">{error || 'Product not found.'}</div>;
  }

  const hasSizeCharts = product.sizeCharts && product.sizeCharts.length > 0;

  return (
    <div className="bg-white">
      {isSizeChartModalOpen && hasSizeCharts && <SizeChartModal charts={product.sizeCharts!} onClose={() => setIsSizeChartModalOpen(false)} />}
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <button onClick={onNavigateBack} className="text-sm font-medium text-[#D9232D] hover:text-red-700 mb-6">
          &larr; Back to Products
        </button>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Product Image */}
          <div>
            <img src={product.imageUrls[0]} alt={product.name} className="w-full h-auto object-cover rounded-lg shadow-lg" />
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <h1 className="text-4xl font-bold text-gray-900">{product.name}</h1>
            <p className="text-md text-gray-500 mt-2">Sold by: <span className="text-green-600 font-medium">{product.seller}</span></p>
            
            <div className="flex items-center mt-4">
              <StarRating rating={product.averageRating || 0} readOnly />
              <span className="text-md text-gray-600 ml-3">({product.reviewCount || 0} reviews)</span>
            </div>

            <div className="flex items-baseline mt-6">
              <p className="text-4xl font-bold text-[#D9232D]">₹{product.price.toLocaleString('en-IN')}</p>
              {product.oldPrice && (
                <p className="text-xl text-gray-400 line-through ml-4">₹{product.oldPrice.toLocaleString('en-IN')}</p>
              )}
            </div>
            
            <p className="mt-6 text-gray-700 leading-relaxed">{product.description}</p>
            
            <div className="mt-4 flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Size: {product.sizes.join(', ')}</span>
                {hasSizeCharts && (
                    <button onClick={() => setIsSizeChartModalOpen(true)} className="text-sm font-medium text-blue-600 hover:underline">
                        View Size Chart
                    </button>
                )}
            </div>
            
            <div className="mt-8 flex items-center space-x-4">
               <div className="flex items-center border border-gray-300 rounded-md">
                 <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-2 text-lg font-semibold text-gray-700 focus:outline-none">-</button>
                 <input 
                   type="number" 
                   value={quantity} 
                   onChange={handleQuantityChange} 
                   className="w-16 text-center border-l border-r border-gray-300 focus:outline-none"
                   min="1"
                   max={product.stock}
                 />
                 <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="px-3 py-2 text-lg font-semibold text-gray-700 focus:outline-none">+</button>
               </div>
               <button 
                  onClick={handleAddToCart}
                  className="flex-grow bg-[#D9232D] text-white py-3 rounded-md text-lg font-semibold hover:bg-red-700 transition-colors disabled:bg-red-300"
                  disabled={product.stock === 0 || !product.isAvailable}
               >
                 {product.stock > 0 && product.isAvailable ? 'Add to Cart' : 'Out of Stock'}
               </button>
               <button
                  onClick={handleShare}
                  className="flex-shrink-0 p-3 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 hover:text-green-600 transition-colors"
                  aria-label="Share on WhatsApp"
                  title="Share on WhatsApp"
                >
                  <WhatsAppIcon />
                </button>
            </div>
            {product.stock > 0 && product.stock <= 10 && <p className="text-sm text-yellow-600 mt-2">Only {product.stock} items left in stock!</p>}
          </div>
        </div>

        {/* More Details Section */}
        <div className="mt-20 border-t border-gray-200 pt-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Product Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                 <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-xl font-semibold mb-4">Specifications</h3>
                     <dl>
                        <DetailRow label="Subcategory" value={product.subcategory} />
                        <DetailRow label="Available Sizes" value={product.sizes.join(', ')} />
                        {product.department === 'Kids' && (
                          <>
                            <DetailRow label="Gender" value={product.gender} />
                            <DetailRow label="Age Group" value={product.ageGroup} />
                          </>
                        )}
                        <DetailRow label="Technical Details" value={<p className="whitespace-pre-wrap">{product.technicalDetails}</p>} />
                        <DetailRow label="Warranty" value={product.warranty} />
                        <DetailRow label="HSN Code" value={product.hsnCode} />
                        <DetailRow label="Additional Info" value={<p className="whitespace-pre-wrap">{product.additionalInfo}</p>} />
                    </dl>
                </div>
                 <div className="bg-gray-50 p-6 rounded-lg">
                    <h3 className="text-xl font-semibold mb-4">Shipping & Offers</h3>
                    <dl>
                        <DetailRow label="Dispatch Time" value={product.dispatchTime} />
                        <DetailRow label="Return Policy" value={product.returnPolicy} />
                        <DetailRow label="Packaging" value={product.packagingInfo} />
                        <DetailRow label="Offers" value={product.offers} />
                        <DetailRow label="Delivery Options" value={
                             <div className="flex flex-col items-end">
                                {product.freeDelivery && <span className="text-green-600 font-semibold">Free Delivery Available</span>}
                                {product.fastestDelivery && <span className="text-blue-600 font-semibold">Fastest Delivery Available</span>}
                            </div>
                        } />
                    </dl>
                </div>
            </div>
        </div>


        {/* Reviews Section */}
        <div className="mt-20 border-t border-gray-200 pt-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Customer Reviews</h2>

          {/* Review Submission Form */}
          <div className="bg-gray-50 p-6 rounded-lg mb-10">
            <h3 className="text-xl font-semibold mb-4">Leave a Review</h3>
            <form onSubmit={handleReviewSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Your Rating</label>
                <StarRating rating={newRating} onRatingChange={setNewRating} />
              </div>
              <div className="mb-4">
                <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-2">Your Review</label>
                <textarea
                  id="comment"
                  rows={4}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  placeholder="Share your thoughts about the product..."
                />
              </div>
              {formError && <p className="text-red-500 text-sm mb-4">{formError}</p>}
              <button type="submit" className="px-6 py-2 bg-gray-800 text-white font-semibold rounded-md hover:bg-black transition-colors">
                Submit Review
              </button>
            </form>
          </div>

          {/* Existing Reviews List */}
          <div className="space-y-8">
            {reviews.length > 0 ? (
              reviews.map(review => (
                <div key={review.id} className="border-b border-gray-200 pb-6">
                  <div className="flex items-center mb-2">
                    <StarRating rating={review.rating} readOnly />
                    <p className="ml-4 text-lg font-bold text-gray-800">{review.userName}</p>
                  </div>
                  <p className="text-sm text-gray-500 mb-3">{review.date}</p>
                  <p className="text-gray-700">{review.comment}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500">This product has no reviews yet. Be the first to leave one!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;