import React, { useState } from 'react';
import { Heart, Star } from 'lucide-react';

const ProductCard = ({ shoe, onAddToCart, onToggleWishlist, isInWishlist, isAdmin, onQuickBuy }) => {
  const [selectedSize, setSelectedSize] = useState(null);
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition flex flex-col h-full">
      <div className="relative">
        <img src={shoe.image} alt={shoe.name} className="w-full h-48 object-cover" />
        {!isAdmin && (
          <button onClick={() => onToggleWishlist(shoe.id)} className={`absolute top-2 right-2 p-2 rounded-full ${isInWishlist ? 'bg-red-500 text-white' : 'bg-white text-gray-600'}`}>
            <Heart className="w-5 h-5" fill={isInWishlist ? 'currentColor' : 'none'} />
          </button>
        )}
        {!shoe.inStock && <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"><span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold">Out of Stock</span></div>}
        {shoe.inStock && <div className="absolute bottom-2 left-2 bg-white px-2 py-1 rounded text-xs font-medium">{shoe.quantity} left</div>}
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-bold text-lg">{shoe.name}</h3>
            <p className="text-gray-600 text-sm">{shoe.brand}</p>
          </div>
          <p className="font-bold text-lg text-blue-600">${shoe.price}</p>
        </div>
        <div className="flex items-center gap-1 mb-3">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">{shoe.rating}</span>
        </div>
        {!isAdmin && (
          <>
            <div className="mt-auto">
              <div className="mb-3">
                <p className="text-sm font-medium mb-2">Select Size:</p>
                <div className="flex flex-wrap gap-2">
                  {shoe.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      disabled={!shoe.inStock}
                      className={`px-3 py-1 rounded border ${selectedSize === size ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 hover:border-blue-500'} ${!shoe.inStock && 'opacity-50 cursor-not-allowed'}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => { if (selectedSize && shoe.inStock) { onAddToCart(shoe, selectedSize); setSelectedSize(null); }}}
                  disabled={!selectedSize || !shoe.inStock}
                  className={`flex-1 py-2 rounded-lg font-medium ${selectedSize && shoe.inStock ? 'bg-blue-500 text-white hover:bg-blue-600' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
                >
                  {!shoe.inStock ? 'Out of Stock' : selectedSize ? 'Add to Cart' : 'Select Size'}
                </button>
                {selectedSize && shoe.inStock && (
                  <button onClick={() => onQuickBuy(shoe, selectedSize)} className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600">
                    Buy Now
                  </button>
                )}
              </div>
            </div>
          </>
        )}
        {isAdmin && (
          <div className="text-center py-2 bg-gray-100 rounded-lg text-sm text-gray-600">
            Admin View Only
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
