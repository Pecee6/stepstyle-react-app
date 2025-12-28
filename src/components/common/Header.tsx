import React from 'react';
import { Heart, LogOut, Mail, MessageCircle, Package, Settings, ShoppingCart, UserCircle } from 'lucide-react';

const Header = ({ cartCount, wishlistCount, onCartClick, onWishlistClick, currentUser, onLogout, onViewChange, view, isAdmin, notificationCount, onNotificationClick, supportCount = 0 }) => (
  <header className="bg-gray-900 text-white shadow-lg sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 py-4">
      <div className="flex items-center justify-between">
        <div className="text-2xl font-bold cursor-pointer" onClick={() => onViewChange('store')}>StepStyle</div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => onViewChange('store')} 
            className={`px-3 py-2 rounded-lg ${view === 'store' ? 'bg-gray-700' : 'hover:bg-gray-800'}`}
          >
            Store
          </button>
          {isAdmin && (
            <>
              <button 
                onClick={() => onViewChange('inventory')} 
                className={`px-3 py-2 rounded-lg flex items-center gap-2 ${view === 'inventory' ? 'bg-gray-700' : 'hover:bg-gray-800'}`}
              >
                <Settings className="w-5 h-5" />
                Inventory
              </button>
              <button
                onClick={() => onViewChange('support')}
                className={`px-3 py-2 rounded-lg flex items-center gap-2 ${view === 'support' ? 'bg-gray-700' : 'hover:bg-gray-800'}`}
              >
                <MessageCircle className="w-5 h-5" />
                Support
                {supportCount > 0 && (
                  <span className="ml-1 bg-green-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                    {supportCount}
                  </span>
                )}
              </button>
            </>
          )}
          <button 
            onClick={() => onViewChange('orders')} 
            className={`px-3 py-2 rounded-lg flex items-center gap-2 ${view === 'orders' ? 'bg-gray-700' : 'hover:bg-gray-800'}`}
          >
            <Package className="w-5 h-5" />
            Orders
          </button>
          <div className="flex items-center gap-2 px-3 py-2 bg-gray-800 rounded-lg">
            <UserCircle className="w-5 h-5" />
            <span className="text-sm">{currentUser.name}</span>
            {currentUser.isAdmin && <span className="ml-2 px-2 py-1 bg-red-500 text-xs rounded">ADMIN</span>}
          </div>
          <>
            <button onClick={onNotificationClick} className="relative p-2 hover:bg-gray-800 rounded-lg">
              <Mail className="w-6 h-6" />
              {notificationCount > 0 && <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">{notificationCount}</span>}
            </button>
            {!isAdmin && (
              <>
                <button onClick={onWishlistClick} className="relative p-2 hover:bg-gray-800 rounded-lg">
                  <Heart className="w-6 h-6" />
                  {wishlistCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">{wishlistCount}</span>}
                </button>
                <button onClick={onCartClick} className="relative p-2 hover:bg-gray-800 rounded-lg">
                  <ShoppingCart className="w-6 h-6" />
                  {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">{cartCount}</span>}
                </button>
              </>
            )}
          </>
          <button onClick={onLogout} className="p-2 hover:bg-gray-800 rounded-lg">
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  </header>
);

export default Header;
