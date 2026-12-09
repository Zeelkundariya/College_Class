import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const BookCard = ({ book, onDelete, onRate }) => {
  const { user } = useAuth();
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [showAllRatings, setShowAllRatings] = useState(false);

  const handleSubmitRating = (e) => {
    e.preventDefault();
    onRate(book._id, rating, review);
    setShowRatingForm(false);
    setRating(5);
    setReview('');
  };

  const userRating = book.ratings?.find(r => r.user._id === user.id || r.user === user.id);
  const isOwner = book.addedBy._id === user.id || book.addedBy === user.id;

  return (
    <div className="card bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100 overflow-hidden">
      {/* Gradient Header Bar */}
      <div className="h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500"></div>
      
      <div className="p-6">
        {/* Header with title and delete button */}
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800 mb-1 line-clamp-2 hover:text-purple-600 transition-colors duration-200">
              {book.title}
            </h3>
            <p className="text-gray-600 mb-3 flex items-center">
              <svg className="w-4 h-4 mr-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {book.author}
            </p>
            <span className="inline-block bg-gradient-to-r from-purple-500 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-medium shadow-md">
              {book.genre}
            </span>
          </div>
          
          {isOwner && (
            <button
              onClick={() => onDelete(book._id)}
              className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-all duration-200 ml-2 group"
              title="Delete book"
              aria-label="Delete book"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          )}
        </div>

        {/* Description */}
        <p className="text-gray-700 mb-4 line-clamp-3 text-sm leading-relaxed">
          {book.description}
        </p>

        {/* Additional Info */}
        <div className="space-y-2 mb-4">
          {book.publishedYear && (
            <div className="flex items-center text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
              <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Published: {book.publishedYear}
            </div>
          )}
          {book.isbn && (
            <div className="flex items-center text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
              <svg className="w-4 h-4 mr-2 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
              ISBN: {book.isbn}
            </div>
          )}
        </div>

        {/* Rating Display */}
        <div className="mb-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
          <div className="flex items-center mb-3">
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={`text-2xl transition-all duration-200 ${
                    star <= Math.round(book.averageRating)
                      ? 'text-yellow-400 drop-shadow-sm'
                      : 'text-gray-300'
                  }`}
                >
                  ★
                </span>
              ))}
            </div>
            <span className="ml-3 text-gray-700 font-bold text-lg">
              {book.averageRating > 0 ? book.averageRating.toFixed(1) : 'No ratings'}
            </span>
            {book.totalRatings > 0 && (
              <span className="ml-2 text-gray-500 text-sm bg-white rounded-full px-2 py-1">
                ({book.totalRatings})
              </span>
            )}
          </div>

          {/* User's Rating */}
          {userRating && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-400 rounded-lg p-3 mb-3 shadow-sm">
              <p className="text-sm text-blue-800 font-semibold flex items-center">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Your rating: {'★'.repeat(userRating.rating)}{'☆'.repeat(5 - userRating.rating)}
              </p>
              {userRating.review && (
                <p className="text-sm text-blue-700 mt-2 italic leading-relaxed">
                  "{userRating.review}"
                </p>
              )}
            </div>
          )}

          {/* Show All Ratings */}
          {book.ratings && book.ratings.length > 0 && (
            <div>
              <button
                onClick={() => setShowAllRatings(!showAllRatings)}
                className="text-sm text-purple-600 hover:text-pink-600 font-semibold transition-colors duration-200 flex items-center group"
              >
                <svg className={`w-4 h-4 mr-1 transition-transform duration-200 ${showAllRatings ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                {showAllRatings ? 'Hide ratings' : `View all ${book.ratings.length} ratings`}
              </button>
              
              {showAllRatings && (
                <div className="mt-3 space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                  {book.ratings.map((r, index) => (
                    <div key={r._id || index} className="bg-white rounded-lg p-3 text-sm shadow-sm border border-gray-100 hover:border-purple-200 transition-colors duration-200">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-800 flex items-center">
                          <svg className="w-4 h-4 mr-1 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {r.user?.name || 'Anonymous'}
                        </span>
                        <span className="text-yellow-500 font-medium">
                          {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                        </span>
                      </div>
                      {r.review && (
                        <p className="text-gray-700 italic leading-relaxed mb-2">"{r.review}"</p>
                      )}
                      <p className="text-xs text-gray-500 flex items-center">
                        <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rating Form or Button */}
        {!showRatingForm ? (
          <button
            onClick={() => {
              setShowRatingForm(true);
              if (userRating) {
                setRating(userRating.rating);
                setReview(userRating.review || '');
              }
            }}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden group"
          >
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
            <span className="relative flex items-center justify-center">
              {userRating ? (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Update Rating
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  Rate this Book
                </>
              )}
            </span>
          </button>
        ) : (
          <div onSubmit={handleSubmitRating} className="space-y-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">
                Your Rating
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="input-field w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white text-base cursor-pointer"
              >
                {[5, 4, 3, 2, 1].map(num => (
                  <option key={num} value={num}>
                    {'⭐'.repeat(num)} ({num} star{num !== 1 && 's'})
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-2 text-gray-700">
                Review (optional)
              </label>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                className="input-field w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 bg-white text-sm resize-none"
                rows="3"
                placeholder="Share your thoughts about this book..."
                maxLength="1000"
              />
              <div className="flex justify-between items-center mt-1">
                <p className="text-xs text-gray-500">
                  {review.length}/1000 characters
                </p>
                <div className={`w-16 h-1 rounded-full ${review.length > 900 ? 'bg-red-400' : review.length > 500 ? 'bg-yellow-400' : 'bg-green-400'}`}></div>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={handleSubmitRating}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden group"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-pink-600 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
                <span className="relative">
                  {userRating ? 'Update' : 'Submit'} Rating
                </span>
              </button>
              <button
                onClick={() => {
                  setShowRatingForm(false);
                  setRating(5);
                  setReview('');
                }}
                className="flex-1 bg-white text-gray-700 font-semibold py-3 px-4 rounded-lg border-2 border-gray-300 hover:border-purple-400 hover:text-purple-600 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Footer - Added by */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-500 flex items-center">
            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Added by <span className="font-semibold text-gray-700 mx-1">{book.addedBy.name}</span>
            {book.createdAt && (
              <>
                <span className="mx-1">•</span>
                <span>{new Date(book.createdAt).toLocaleDateString()}</span>
              </>
            )}
          </p>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #a855f7, #ec4899);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #9333ea, #db2777);
        }
      `}</style>
    </div>
  );
};

export default BookCard;