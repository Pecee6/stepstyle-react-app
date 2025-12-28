import React, { useEffect, useMemo, useRef, useState } from 'react';

import { SHOES_DATA, DEMO_USERS } from './data/initialData';
import { loadPersistedState, savePersistedState } from './lib/persistence';

import LoginPage from './components/auth/LoginPage';
import RegisterPage from './components/auth/RegisterPage';
import Header from './components/common/Header';
import SearchFilter from './components/store/SearchFilter';
import ProductCard from './components/store/ProductCard';
import InventoryManagement from './components/admin/InventoryManagement';
import AdminOrders from './components/admin/AdminOrders';
import UserOrders from './components/store/UserOrders';
import AdminSupportInbox from './components/admin/AdminSupportInbox';
import NotificationsSidebar from './components/common/NotificationsSidebar';
import CartSidebar from './components/store/CartSidebar';
import WishlistSidebar from './components/store/WishlistSidebar';
import CheckoutModal from './components/store/CheckoutModal';
import CustomerServiceWidget from './components/support/CustomerServiceWidget';

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [showLogin, setShowLogin] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ brand: null, maxPrice: 200 });
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [shoes, setShoes] = useState(SHOES_DATA);
  const [users, setUsers] = useState(DEMO_USERS);
  const [orders, setOrders] = useState([]);
  const [view, setView] = useState('store');
  const [showNotifications, setShowNotifications] = useState(false);
  const [supportMessages, setSupportMessages] = useState([]);

const hasLoadedFromServer = useRef(false);

useEffect(() => {
  (async () => {
    const persisted = await loadPersistedState();
    if (persisted) {
      if (persisted.shoes) setShoes(persisted.shoes);
      if (persisted.users) setUsers(persisted.users);
      if (persisted.orders) setOrders(persisted.orders);
      if (persisted.supportMessages) setSupportMessages(persisted.supportMessages);
    }
    hasLoadedFromServer.current = true;
  })();
}, []);

useEffect(() => {
  if (!hasLoadedFromServer.current) return;
  const t = setTimeout(() => {
    savePersistedState({ shoes, users, orders, supportMessages });
  }, 300);
  return () => clearTimeout(t);
}, [shoes, users, orders, supportMessages]);


  const filteredShoes = useMemo(() => shoes.filter(shoe => 
    (shoe.name.toLowerCase().includes(searchTerm.toLowerCase()) || shoe.brand.toLowerCase().includes(searchTerm.toLowerCase())) &&
    (!filters.brand || shoe.brand === filters.brand) &&
    shoe.price <= filters.maxPrice
  ), [searchTerm, filters, shoes]);

  const handleAddToCart = (shoe, size) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === shoe.id && item.size === size);
      if (existing) {
        return prev.map(item => 
          item.id === shoe.id && item.size === size 
            ? {...item, quantity: item.quantity + 1} 
            : item
        );
      }
      return [...prev, {...shoe, size, quantity: 1}];
    });
  };

  const handleCheckoutComplete = (orderData) => {
    const newOrder = {
      id: Date.now(),
      userEmail: currentUser.email,
      items: [...cartItems],
      ...orderData,
      date: new Date().toISOString(),
      status: 'Pending'
    };
    setOrders(prev => [...prev, newOrder]);
    // Notify admin about new order
    setUsers(prevUsers => ({
      ...prevUsers,
      ['admin@store.com']: {
        ...prevUsers['admin@store.com'],
        notifications: [
          ...(prevUsers['admin@store.com']?.notifications || []),
          {
            id: Date.now(),
            type: 'new_order',
            orderId: newOrder.id,
            message: `New order #${newOrder.id} placed by ${newOrder.userEmail}`,
            date: new Date().toISOString(),
            read: false
          }
        ]
      }
    }));
    setCartItems([]);
    setShowCheckout(false);
    setIsCartOpen(false);
  };

  const handleQuickBuy = (shoe, size) => {
    setCartItems([{...shoe, size, quantity: 1}]);
    setShowCheckout(true);
  };

  const handleOrderAction = (orderId, action) => {
    setOrders(prev => {
      if (action === 'delete') {
        return prev.filter(order => order.id !== orderId);
      }
      
      return prev.map(order => {
        if (order.id === orderId) {
          if (action === 'accept') {
            // Deduct items from inventory
            order.items.forEach(item => {
              setShoes(prevShoes => prevShoes.map(shoe => {
                if (shoe.id === item.id) {
                  const newQuantity = shoe.quantity - item.quantity;
                  return {
                    ...shoe,
                    quantity: newQuantity,
                    inStock: newQuantity > 0
                  };
                }
                return shoe;
              }));
            });

            // Calculate delivery time (3-7 business days)
            const deliveryDays = Math.floor(Math.random() * 5) + 3;
            const estimatedDelivery = new Date();
            estimatedDelivery.setDate(estimatedDelivery.getDate() + deliveryDays);

            // Send notification to user
            setUsers(prevUsers => ({
              ...prevUsers,
              [order.userEmail]: {
                ...prevUsers[order.userEmail],
                notifications: [
                  ...(prevUsers[order.userEmail].notifications || []),
                  {
                    id: Date.now(),
                    type: 'order_accepted',
                    orderId: order.id,
                    message: `Your order #${order.id} has been confirmed and is being processed!`,
                    estimatedDelivery: estimatedDelivery.toLocaleDateString(),
                    date: new Date().toISOString(),
                    read: false
                  }
                ]
              }
            }));

            return { ...order, status: 'Confirmed', estimatedDelivery: estimatedDelivery.toISOString() };
          } else if (action === 'decline') {
            // Send notification to user
            setUsers(prevUsers => ({
              ...prevUsers,
              [order.userEmail]: {
                ...prevUsers[order.userEmail],
                notifications: [
                  ...(prevUsers[order.userEmail].notifications || []),
                  {
                    id: Date.now(),
                    type: 'order_declined',
                    orderId: order.id,
                    message: `We're sorry, but your order #${order.id} could not be processed. Please contact support for more information.`,
                    date: new Date().toISOString(),
                    read: false
                  }
                ]
              }
            }));

            return { ...order, status: 'Declined' };
          }
        }
        return order;
      });
    });
  };

  const markNotificationAsRead = (notificationId) => {
    setUsers(prev => ({
      ...prev,
      [currentUser.email]: {
        ...prev[currentUser.email],
        notifications: prev[currentUser.email].notifications.map(n => 
          n.id === notificationId ? { ...n, read: true } : n
        )
      }
    }));
  };

  const handleUserUpdate = (email, updates) => {
    setUsers(prev => ({
      ...prev,
      [email]: {
        ...prev[email],
        ...updates
      }
    }));
    if (currentUser && currentUser.email === email) {
      setCurrentUser(prev => ({
        ...prev,
        ...updates
      }));
    }
  };

  // Customer service (Clippy) messages
  const submitSupportMessage = ({ email, description, question }) => {
    const msg = {
      id: Date.now(),
      userEmail: email,
      description,
      question,
      date: new Date().toISOString(),
      read: false,
      replies: []
    };
    setSupportMessages(prev => [...prev, msg]);
    // Notify admin in notifications + inbox badge
    setUsers(prevUsers => ({
      ...prevUsers,
      ['admin@store.com']: {
        ...prevUsers['admin@store.com'],
        notifications: [
          ...(prevUsers['admin@store.com']?.notifications || []),
          {
            id: Date.now() + 1,
            type: 'support_message',
            messageId: msg.id,
            message: `New support message from ${email}`,
            date: new Date().toISOString(),
            read: false
          }
        ]
      }
    }));
  };

  const adminDeleteSupportMessage = (messageId) => {
    setSupportMessages(prev => prev.filter(m => m.id !== messageId));
  };

  const adminReplySupportMessage = (messageId, replyText) => {
    if (!replyText?.trim()) return;

    let targetEmail = null;
    setSupportMessages(prev => prev.map(m => {
      if (m.id === messageId) {
        targetEmail = m.userEmail;
        return {
          ...m,
          read: true,
          replies: [
            ...(m.replies || []),
            {
              id: Date.now(),
              from: 'admin@store.com',
              text: replyText.trim(),
              date: new Date().toISOString()
            }
          ]
        };
      }
      return m;
    }));

    if (targetEmail) {
      // Reply goes to user (as a notification)
      setUsers(prevUsers => ({
        ...prevUsers,
        [targetEmail]: {
          ...(prevUsers[targetEmail] || { name: targetEmail.split('@')[0], email: targetEmail, password: '', isAdmin: false, notifications: [] }),
          notifications: [
            ...((prevUsers[targetEmail]?.notifications) || []),
            {
              id: Date.now() + 2,
              type: 'support_reply',
              messageId,
              message: `Support reply: ${replyText.trim()}`,
              date: new Date().toISOString(),
              read: false
            }
          ]
        }
      }));
    }
  };

  const markSupportMessageAsRead = (messageId) => {
    setSupportMessages(prev => prev.map(m => m.id === messageId ? { ...m, read: true } : m));
  };

  if (!currentUser) {
    if (showLogin) {
      return <LoginPage users={users} onLogin={(user) => setCurrentUser(user)} onSwitch={() => setShowLogin(false)} />;
    } else {
      return <RegisterPage users={users} setUsers={setUsers} onRegister={(user) => setCurrentUser(user)} onSwitch={() => setShowLogin(true)} />;
    }
  }

  const userNotifications = users[currentUser.email]?.notifications || [];
  const unreadCount = userNotifications.filter(n => !n.read).length;

  const adminNotifications = users['admin@store.com']?.notifications || [];
  const adminUnreadCount = adminNotifications.filter(n => !n.read).length;
  const adminSupportUnreadCount = supportMessages.filter(m => !m.read).length;

  if (currentUser.isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header 
          cartCount={0}
          wishlistCount={0}
          onCartClick={() => {}}
          currentUser={currentUser}
          onLogout={() => { setCurrentUser(null); setCartItems([]); setWishlist([]); }}
          onViewChange={setView}
          view={view}
          isAdmin={true}
          notificationCount={adminUnreadCount}
          onNotificationClick={() => setShowNotifications(true)}
          supportCount={adminSupportUnreadCount}
        />
        <main className="max-w-7xl mx-auto px-4 py-8">
          {view === 'store' && (
            <>
              <h1 className="text-4xl font-bold mb-2">Admin - Product Management</h1>
              <p className="text-gray-600 mb-8">Manage store inventory</p>
              <SearchFilter 
                searchTerm={searchTerm} 
                onSearchChange={setSearchTerm} 
                filters={filters} 
                onFilterChange={(type, val) => setFilters(prev => ({...prev, [type]: prev[type] === val ? null : val}))} 
                onClearFilters={() => { setFilters({ brand: null, maxPrice: 200 }); setSearchTerm(''); }} 
              />
              <p className="text-gray-600 mb-4">Showing {filteredShoes.length} products</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredShoes.map(shoe => (
                  <ProductCard 
                    key={shoe.id} 
                    shoe={shoe} 
                    onAddToCart={handleAddToCart} 
                    onToggleWishlist={(id) => {}}
                    isInWishlist={false}
                    isAdmin={true}
                    onQuickBuy={handleQuickBuy}
                  />
                ))}
              </div>
            </>
          )}
          {view === 'inventory' && (
            <InventoryManagement shoes={shoes} setShoes={setShoes} />
          )}
          {view === 'orders' && (
            <AdminOrders orders={orders} onOrderAction={handleOrderAction} />
          )}
          {view === 'support' && (
            <AdminSupportInbox
              messages={supportMessages}
              onMarkAsRead={markSupportMessageAsRead}
              onReply={adminReplySupportMessage}
              onDelete={adminDeleteSupportMessage}
            />
          )}
        </main>
        <NotificationsSidebar
          isOpen={showNotifications}
          onClose={() => setShowNotifications(false)}
          notifications={adminNotifications}
          onMarkAsRead={markNotificationAsRead}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)} 
        wishlistCount={wishlist.length} 
        onCartClick={() => setIsCartOpen(true)}
        onWishlistClick={() => setIsWishlistOpen(true)}
        currentUser={currentUser}
        onLogout={() => { setCurrentUser(null); setCartItems([]); setWishlist([]); }}
        onViewChange={setView}
        view={view}
        isAdmin={false}
        notificationCount={unreadCount}
        onNotificationClick={() => setShowNotifications(true)}
      />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {view === 'store' && (
          <>
            <h1 className="text-4xl font-bold mb-2">Find Your Perfect Shoes</h1>
            <p className="text-gray-600 mb-8">Discover the latest styles</p>
            <SearchFilter 
              searchTerm={searchTerm} 
              onSearchChange={setSearchTerm} 
              filters={filters} 
              onFilterChange={(type, val) => setFilters(prev => ({...prev, [type]: prev[type] === val ? null : val}))} 
              onClearFilters={() => { setFilters({ brand: null, maxPrice: 200 }); setSearchTerm(''); }} 
            />
            <p className="text-gray-600 mb-4">Showing {filteredShoes.length} products</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredShoes.map(shoe => (
                <ProductCard 
                  key={shoe.id} 
                  shoe={shoe} 
                  onAddToCart={handleAddToCart} 
                  onToggleWishlist={(id) => setWishlist(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])} 
                  isInWishlist={wishlist.includes(shoe.id)}
                  isAdmin={false}
                  onQuickBuy={handleQuickBuy}
                />
              ))}
            </div>
          </>
        )}
        {view === 'orders' && (
          <UserOrders orders={orders.filter(o => o.userEmail === currentUser.email)} />
        )}
      </main>
      <CartSidebar 
        isOpen={isCartOpen && !showCheckout} 
        onClose={() => setIsCartOpen(false)} 
        cartItems={cartItems} 
        onUpdateQuantity={(id, size, qty) => setCartItems(prev => qty <= 0 ? prev.filter(item => !(item.id === id && item.size === size)) : prev.map(item => item.id === id && item.size === size ? {...item, quantity: qty} : item))} 
        onRemove={(id, size) => setCartItems(prev => prev.filter(item => !(item.id === id && item.size === size)))}
        onCheckout={() => setShowCheckout(true)}
      />
      <WishlistSidebar
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlist={wishlist}
        shoes={shoes}
        onRemove={(id) => setWishlist(prev => prev.filter(i => i !== id))}
        onAddToCart={handleAddToCart}
        onQuickBuy={handleQuickBuy}
      />
      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        cartItems={cartItems}
        onComplete={handleCheckoutComplete}
      />
      <NotificationsSidebar
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={userNotifications}
        onMarkAsRead={markNotificationAsRead}
      />
      <CustomerServiceWidget
        currentUser={currentUser}
        onSubmit={submitSupportMessage}
      />
    </div>
  );
};

export default App;