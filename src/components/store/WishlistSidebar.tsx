import React, { useState } from 'react';
import { Heart, X } from 'lucide-react';

const WishlistSidebar = ({ isOpen, onClose, wishlist, shoes, onRemove, onAddToCart, onQuickBuy }) => {
  const wishlistItems = shoes.filter(shoe => wishlist.includes(shoe.id));
  const [selectedSizes, setSelectedSizes] = useState({});
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold">Wishlist ({wishlist.length})</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {wishlistItems.length === 0 ? (
            <div className="text-center text-gray-500 py-12"><Heart className="w-16 h-16 mx-auto mb-4 text-gray-300" /><p>Your wishlist is empty</p></div>
          ) : (
            <div className="space-y-4">
              {wishlistItems.map(item => (
                <div key={item.id} className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex gap-3 mb-3">
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded" />
                    <div className="flex-1">
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-sm text-gray-600">{item.brand}</p>
                      <p className="text-sm font-bold text-blue-600">${item.price}</p>
                      {!item.inStock && <p className="text-xs text-red-500 mt-1">Out of Stock</p>}
                    </div>
                  </div>
                  {item.inStock && (
                    <>
                      <div className="mb-2">
                        <p className="text-xs font-medium mb-1">Select Size:</p>
                        <div className="flex flex-wrap gap-1">
                          {item.sizes.map(size => (
                            <button 
                              key={size} 
                              onClick={() => setSelectedSizes(prev => ({...prev, [item.id]: size}))}
                              className={`px-2 py-1 text-xs rounded border ${selectedSizes[item.id] === size ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-300 hover:border-blue-500'}`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => { 
                            const size = selectedSizes[item.id] || item.sizes[0];
                            onAddToCart(item, size); 
                          }} 
                          className="flex-1 text-sm py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                          Add to Cart
                        </button>
                        <button 
                          onClick={() => {
                            const size = selectedSizes[item.id] || item.sizes[0];
                            onQuickBuy(item, size);
                            onClose();
                          }}
                          className="flex-1 text-sm py-2 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                          Buy Now
                        </button>
                      </div>
                    </>
                  )}
                  <button onClick={() => onRemove(item.id)} className="w-full mt-2 text-sm text-red-500 hover:text-red-700">Remove from Wishlist</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WishlistSidebar;
