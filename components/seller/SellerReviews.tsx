import React, { useMemo } from 'react';
import type { User, Product, Review } from '../../types';
import StarRating from '../StarRating';

interface SellerReviewsProps {
  currentUser: User;
  allProducts: Product[];
  allReviews: Review[];
}

const SellerReviews: React.FC<SellerReviewsProps> = ({ currentUser, allProducts, allReviews }) => {

  const sellerProductIds = useMemo(() => {
    return allProducts
      .filter(p => p.sellerId === currentUser.id)
      .map(p => p.id);
  }, [allProducts, currentUser.id]);

  const sellerReviews = useMemo(() => {
    return allReviews
      .filter(review => sellerProductIds.includes(review.productId))
      .map(review => ({
        ...review,
        productName: allProducts.find(p => p.id === review.productId)?.name || 'Unknown Product'
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [allReviews, sellerProductIds, allProducts]);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Product Reviews</h1>
      <div className="bg-white shadow-md rounded-lg">
        {sellerReviews.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {sellerReviews.map(review => (
              <li key={review.id} className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-1">
                    <div className="flex justify-between items-center">
                        <h3 className="text-sm font-bold text-gray-800">Review for: <span className="text-[#D9232D]">{review.productName}</span></h3>
                        <p className="text-xs text-gray-500">{review.date}</p>
                    </div>
                    <div className="flex items-center mt-1">
                      <StarRating rating={review.rating} readOnly />
                      <p className="ml-2 text-sm font-semibold text-gray-700">{review.userName}</p>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">{review.comment}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <p>You have no reviews on your products yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellerReviews;