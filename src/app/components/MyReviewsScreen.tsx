import React, { useState } from 'react';
import { ArrowLeft, Star, Trash2 } from 'lucide-react';

interface Review {
  id: number;
  productName: string;
  brand: string;
  rating: number;
  reviewText: string;
  date: string;
}

export const MyReviewsScreen = ({ onBack }: { onBack: () => void }) => {
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 1,
      productName: 'CeraVe Moisturizer',
      brand: 'CeraVe',
      rating: 5,
      reviewText: 'Amazing moisturizer! Hydrates without being greasy. Love it!',
      date: '2 days ago',
    },
    {
      id: 2,
      productName: 'Cetaphil Gentle Cleanser',
      brand: 'Cetaphil',
      rating: 4,
      reviewText: 'Very gentle on sensitive skin. Would recommend!',
      date: '1 week ago',
    },
    {
      id: 3,
      productName: 'The Ordinary Niacinamide',
      brand: 'The Ordinary',
      rating: 4,
      reviewText: 'Good for controlling oil. Affordable and effective.',
      date: '2 weeks ago',
    },
  ]);

  const deleteReview = (id: number) => {
    setReviews(reviews.filter(review => review.id !== id));
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 pt-12 pb-6 sticky top-0 bg-white z-20 shadow-sm">
        <button 
          onClick={onBack}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">My Reviews</h1>
      </div>

      <div className="flex-1 px-6 pb-12 overflow-y-auto">
        {reviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="text-5xl mb-4">📝</div>
            <p className="text-gray-600 text-center">No reviews yet. Start reviewing products!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-[17px]">{review.productName}</h3>
                    <p className="text-sm text-gray-500">{review.brand}</p>
                  </div>
                  <button
                    onClick={() => deleteReview(review.id)}
                    className="p-2 hover:bg-red-50 rounded-full transition-colors"
                  >
                    <Trash2 size={18} className="text-red-500" />
                  </button>
                </div>

                <div className="mb-3">
                  {renderStars(review.rating)}
                </div>

                <p className="text-gray-700 text-sm mb-3">{review.reviewText}</p>

                <p className="text-xs text-gray-500">{review.date}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Home Indicator */}
      <div className="flex justify-center pb-3">
        <div className="w-32 h-1.5 bg-black rounded-full opacity-10"></div>
      </div>
    </div>
  );
};
