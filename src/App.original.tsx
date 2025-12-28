import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ShoppingCart, Heart, Search, Filter, X, Star, LogOut, UserCircle, Check, Package, Settings, Plus, Trash2, CheckCircle, XCircle, Clock, Mail, Bell, Pencil, MessageCircle, Send } from 'lucide-react';

const SHOES_DATA = [
  { id: 1, name: 'Air Runner Pro', brand: 'Nike', price: 129.99, sizes: [7, 8, 9, 10, 11, 12], rating: 4.5, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop', inStock: true, quantity: 50 },
  { id: 2, name: 'Classic Leather', brand: 'Adidas', price: 89.99, sizes: [8, 9, 10, 11], rating: 4.2, image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&h=500&fit=crop', inStock: true, quantity: 30 },
  { id: 3, name: 'Urban Sneaker', brand: 'Puma', price: 74.99, sizes: [7, 8, 9, 10, 11, 12, 13], rating: 4.0, image: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=500&h=500&fit=crop', inStock: true, quantity: 45 },
  { id: 4, name: 'Elite Basketball', brand: 'Nike', price: 159.99, sizes: [9, 10, 11, 12, 13], rating: 4.8, image: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=500&h=500&fit=crop', inStock: true, quantity: 25 },
  { id: 5, name: 'Trail Master', brand: 'Salomon', price: 139.99, sizes: [8, 9, 10, 11, 12], rating: 4.6, image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&h=500&fit=crop', inStock: false, quantity: 0 },
  { id: 6, name: 'Speed Demon', brand: 'Adidas', price: 119.99, sizes: [7, 8, 9, 10, 11], rating: 4.4, image: 'https://images.unsplash.com/photo-1584735175315-9d5df23860e6?w=500&h=500&fit=crop', inStock: true, quantity: 35 },
  { id: 7, name: 'Comfort Walk', brand: 'New Balance', price: 94.99, sizes: [7, 8, 9, 10, 11, 12], rating: 4.3, image: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=500&h=500&fit=crop', inStock: true, quantity: 40 },
  { id: 8, name: 'Fashion Forward', brand: 'Vans', price: 64.99, sizes: [6, 7, 8, 9, 10, 11], rating: 4.1, image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&h=500&fit=crop', inStock: true, quantity: 55 },
];

const DEMO_USERS = {
  'admin@store.com': { name: 'Admin', email: 'admin@store.com', password: 'admin123', isAdmin: true, notifications: [] },
  'user@test.com': { name: 'Test User', email: 'user@test.com', password: 'user123', isAdmin: false, notifications: [] }
};


// --- Persistence (JSON file via local Node server) ---
const API_STATE_URL = '/api/state';

const loadPersistedState = async () => {
  try {
    const res = await fetch(API_STATE_URL);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
};

const savePersistedState = async (state) => {
  try {
    await fetch(API_STATE_URL, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state),
    });
  } catch (e) {
    // ignore network/file errors (app still works in-memory)
  }
};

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

const LoginPage = ({ users, onLogin, onSwitch }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const user = users[email];
    if (!user) {
      setError('User not found');
      return;
    }
    if (user.password !== password) {
      setError('Incorrect password');
      return;
    }
    onLogin(user);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-4xl font-bold text-center mb-2">StepStyle</h1>
        <p className="text-gray-600 text-center mb-8">Sign in to your account</p>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              className="w-full px-4 py-3 border rounded-lg"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
              className="w-full px-4 py-3 border rounded-lg"
            />
          </div>
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <button onClick={handleSubmit} className="w-full bg-blue-500 text-white py-3 rounded-lg font-bold hover:bg-blue-600">
            Sign In
          </button>
        </div>
        
        <p className="text-center mt-6 text-gray-600">
          Don't have an account?{' '}
          <button onClick={onSwitch} className="text-blue-500 font-bold">Register</button>
        </p>
        
        <div className="mt-4 p-3 bg-gray-100 rounded-lg text-xs">
          <p className="font-bold mb-1">Demo Accounts:</p>
          <p>Admin: admin@store.com / admin123</p>
          <p>User: user@test.com / user123</p>
        </div>
      </div>
    </div>
  );
};

const RegisterPage = ({ users, setUsers, onRegister, onSwitch }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError('All fields are required');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (users[formData.email]) {
      setError('Email already registered');
      return;
    }
    
    const newUser = { name: formData.name, email: formData.email, password: formData.password, isAdmin: false, notifications: [] };
    setUsers(prev => ({...prev, [formData.email]: newUser}));
    onRegister(newUser);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-4xl font-bold text-center mb-2">StepStyle</h1>
        <p className="text-gray-600 text-center mb-8">Create your account</p>
        
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Full Name"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full px-4 py-3 border rounded-lg"
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            className="w-full px-4 py-3 border rounded-lg"
          />
          <input
            type="password"
            placeholder="Password"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
            className="w-full px-4 py-3 border rounded-lg"
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
            className="w-full px-4 py-3 border rounded-lg"
          />
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <button onClick={handleSubmit} className="w-full bg-purple-500 text-white py-3 rounded-lg font-bold hover:bg-purple-600">
            Register
          </button>
        </div>
        
        <p className="text-center mt-6 text-gray-600">
          Already have an account?{' '}
          <button onClick={onSwitch} className="text-purple-500 font-bold">Sign In</button>
        </p>
      </div>
    </div>
  );
};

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

const SearchFilter = ({ searchTerm, onSearchChange, filters, onFilterChange, onClearFilters }) => {
  const [showFilters, setShowFilters] = useState(false);
  return (
    <div className="bg-white shadow-md rounded-lg p-4 mb-6">
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" placeholder="Search shoes..." value={searchTerm} onChange={(e) => onSearchChange(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg" />
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2">
          <Filter className="w-5 h-5" />Filters
        </button>
      </div>
      {showFilters && (
        <div className="border-t pt-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Brand</label>
            <div className="flex flex-wrap gap-2">
              {['Nike', 'Adidas', 'Puma', 'New Balance', 'Vans', 'Salomon'].map(brand => (
                <button key={brand} onClick={() => onFilterChange('brand', brand)} className={`px-3 py-1 rounded-full text-sm ${filters.brand === brand ? 'bg-blue-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>{brand}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Price Range: ${filters.maxPrice}</label>
            <input type="range" min="0" max="200" value={filters.maxPrice} onChange={(e) => onFilterChange('maxPrice', e.target.value)} className="w-full" />
          </div>
          <button onClick={onClearFilters} className="text-sm text-blue-600 hover:text-blue-700 font-medium">Clear All Filters</button>
        </div>
      )}
    </div>
  );
};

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

const CartSidebar = ({ isOpen, onClose, cartItems, onUpdateQuantity, onRemove, onCheckout }) => {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold">Shopping Cart ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {cartItems.length === 0 ? (
            <div className="text-center text-gray-500 py-12"><ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-300" /><p>Your cart is empty</p></div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item, idx) => (
                <div key={`${item.id}-${item.size}-${idx}`} className="flex gap-3 bg-gray-50 p-3 rounded-lg">
                  <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded" />
                  <div className="flex-1">
                    <h3 className="font-medium">{item.name}</h3>
                    <p className="text-sm text-gray-600">Size: {item.size}</p>
                    <p className="text-sm font-bold text-blue-600">${item.price}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border rounded">
                        <button onClick={() => onUpdateQuantity(item.id, item.size, item.quantity - 1)} className="px-2 py-1 hover:bg-gray-100">-</button>
                        <span className="px-3 py-1 border-x">{item.quantity}</span>
                        <button onClick={() => onUpdateQuantity(item.id, item.size, item.quantity + 1)} className="px-2 py-1 hover:bg-gray-100">+</button>
                      </div>
                      <button onClick={() => onRemove(item.id, item.size)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {cartItems.length > 0 && (
          <div className="border-t p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Tax (10%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-3">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button onClick={onCheckout} className="w-full bg-blue-500 text-white py-3 rounded-lg font-bold hover:bg-blue-600">
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const CheckoutModal = ({ isOpen, onClose, cartItems, onComplete }) => {
  const [step, setStep] = useState(1); // 1 = Shipping, 2 = Payment, 3 = Review
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    cardNumber: '',
    cardName: '',
    expiry: '',
    cvv: ''
  });
  const [errors, setErrors] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const validateShipping = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state.trim()) newErrors.state = 'State is required';
    if (!formData.zipCode.trim()) newErrors.zipCode = 'ZIP code is required';
    else if (!/^\d{4,5}$/.test(formData.zipCode)) newErrors.zipCode = 'ZIP code must be 4-5 digits';

    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const validatePayment = () => {
    const newErrors = {};

    if (!formData.cardNumber.trim()) newErrors.cardNumber = 'Card number is required';
    else if (!/^\d{12}$/.test(formData.cardNumber.replace(/\s/g, ''))) newErrors.cardNumber = 'Card number must be 12 digits';
    if (!formData.cardName.trim()) newErrors.cardName = 'Cardholder name is required';
    if (!formData.expiry.trim()) newErrors.expiry = 'Expiry date is required';
    else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(formData.expiry)) newErrors.expiry = 'Invalid format (MM/YY)';
    else {
      const [month, year] = formData.expiry.split('/').map(Number);
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 100;
      const currentMonth = currentDate.getMonth() + 1;

      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        newErrors.expiry = 'Card is expired';
      }
    }
    if (!formData.cvv.trim()) newErrors.cvv = 'CVV is required';
    else if (!/^\d{3,4}$/.test(formData.cvv)) newErrors.cvv = 'CVV must be 3-4 digits';

    setErrors(prev => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const validateStep = (targetStep) => {
    if (targetStep === 2) return validateShipping();
    if (targetStep === 3) return validateShipping() && validatePayment();
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step + 1)) return;
    setStep(prev => Math.min(3, prev + 1));
  };

  const handleBack = () => setStep(prev => Math.max(1, prev - 1));

  const handleSubmit = () => {
    if (!validateShipping() || !validatePayment()) return;

    setIsProcessing(true);
    setTimeout(() => {
      const [expiryMonth, expiryYear] = formData.expiry.split('/');
      onComplete({
        ...formData,
        expiryMonth,
        expiryYear,
        subtotal,
        tax,
        total
      });
      setIsProcessing(false);
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        cardNumber: '',
        cardName: '',
        expiry: '',
        cvv: ''
      });
      setErrors({});
      setStep(1);
    }, 2000);
  };

  const handleExpiryChange = (value) => {
    let cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      cleaned = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    if (cleaned.length <= 5) {
      setFormData({ ...formData, expiry: cleaned });
    }
  };

  const maskCard = (val) => {
    const digits = (val || '').replace(/\D/g, '');
    if (digits.length < 4) return '••••';
    return `•••• •••• •••• ${digits.slice(-4)}`;
  };

  const stepLabel = (n) => (n === 1 ? 'Shipping' : n === 2 ? 'Payment' : 'Review');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between z-10">
            <div>
              <h2 className="text-2xl font-bold">Checkout</h2>
              <p className="text-sm text-gray-600 mt-1">Step {step} of 3: {stepLabel(step)}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-6 h-6" /></button>
          </div>

          <div className="px-6 pt-6">
            <div className="flex items-center gap-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      step >= n ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
                    }`}>
                      {n}
                    </div>
                    <span className={`text-sm font-medium ${step >= n ? 'text-gray-900' : 'text-gray-500'}`}>{stepLabel(n)}</span>
                  </div>
                  {n < 3 && <div className={`h-1 mt-3 rounded ${step > n ? 'bg-blue-500' : 'bg-gray-200'}`} />}
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-bold mb-3">Order Summary</h3>
              <div className="space-y-2 mb-3">
                {cartItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.name} (Size {item.size}) x{item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {step === 1 && (
              <div>
                <h3 className="font-bold mb-3">Shipping Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Full Name *</label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg ${errors.fullName ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Address *</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg ${errors.address ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">City *</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">State *</label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className={`w-full px-3 py-2 border rounded-lg ${errors.state ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">ZIP Code *</label>
                    <input
                      type="text"
                      value={formData.zipCode}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length <= 5) setFormData({ ...formData, zipCode: val });
                      }}
                      placeholder="12345"
                      maxLength="5"
                      className={`w-full px-3 py-2 border rounded-lg ${errors.zipCode ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.zipCode && <p className="text-red-500 text-xs mt-1">{errors.zipCode}</p>}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h3 className="font-bold mb-3">Payment Information</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Card Number *</label>
                    <input
                      type="text"
                      value={formData.cardNumber}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length <= 12) setFormData({ ...formData, cardNumber: val });
                      }}
                      placeholder="123456789012"
                      maxLength="12"
                      className={`w-full px-3 py-2 border rounded-lg ${errors.cardNumber ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.cardNumber && <p className="text-red-500 text-xs mt-1">{errors.cardNumber}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Cardholder Name *</label>
                    <input
                      type="text"
                      value={formData.cardName}
                      onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
                      placeholder="John Doe"
                      className={`w-full px-3 py-2 border rounded-lg ${errors.cardName ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    {errors.cardName && <p className="text-red-500 text-xs mt-1">{errors.cardName}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Expiry Date (MM/YY) *</label>
                      <input
                        type="text"
                        value={formData.expiry}
                        onChange={(e) => handleExpiryChange(e.target.value)}
                        placeholder="MM/YY"
                        maxLength="5"
                        className={`w-full px-3 py-2 border rounded-lg ${errors.expiry ? 'border-red-500' : 'border-gray-300'}`}
                      />
                      {errors.expiry && <p className="text-red-500 text-xs mt-1">{errors.expiry}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">CVV *</label>
                      <input
                        type="text"
                        value={formData.cvv}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          if (val.length <= 4) setFormData({ ...formData, cvv: val });
                        }}
                        placeholder="123"
                        maxLength="4"
                        className={`w-full px-3 py-2 border rounded-lg ${errors.cvv ? 'border-red-500' : 'border-gray-300'}`}
                      />
                      {errors.cvv && <p className="text-red-500 text-xs mt-1">{errors.cvv}</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white border rounded-lg p-4">
                <h3 className="font-bold mb-3">Review & Confirm</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium mb-1">Shipping</p>
                    <p>{formData.fullName}</p>
                    <p>{formData.address}</p>
                    <p>{formData.city}, {formData.state} {formData.zipCode}</p>
                    <p className="mt-2 text-gray-600">Email: {formData.email}</p>
                    <p className="text-gray-600">Phone: {formData.phone}</p>
                  </div>
                  <div>
                    <p className="font-medium mb-1">Payment</p>
                    <p>{formData.cardName || '—'}</p>
                    <p>{maskCard(formData.cardNumber)}</p>
                    <p className="text-gray-600">Expiry: {formData.expiry || '—'}</p>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                  <p className="font-medium mb-1">You’re about to pay:</p>
                  <p className="text-lg font-bold">${total.toFixed(2)}</p>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleBack}
                disabled={step === 1 || isProcessing}
                className={`sm:w-40 py-3 rounded-lg font-bold ${
                  step === 1 || isProcessing ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-gray-900 text-white hover:bg-black'
                }`}
              >
                Back
              </button>

              {step < 3 ? (
                <button
                  onClick={handleNext}
                  disabled={isProcessing}
                  className={`flex-1 py-3 rounded-lg font-bold text-white ${
                    isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'
                  }`}
                >
                  Continue
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isProcessing}
                  className={`flex-1 py-3 rounded-lg font-bold text-white ${
                    isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-500 hover:bg-green-600'
                  }`}
                >
                  {isProcessing ? 'Processing Payment...' : `Pay ${total.toFixed(2)}`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NotificationsSidebar = ({ isOpen, onClose, notifications, onMarkAsRead }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold">Notifications ({notifications.filter(n => !n.read).length})</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {notifications.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <Mail className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No notifications</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.slice().reverse().map(notification => (
                <div 
                  key={notification.id} 
                  className={`p-4 rounded-lg border ${notification.read ? 'bg-gray-50 border-gray-200' : 'bg-blue-50 border-blue-200'}`}
                  onClick={() => !notification.read && onMarkAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    {notification.type === 'order_accepted' ? (
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                    ) : notification.type === 'order_declined' ? (
                      <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                    ) : (
                      <Package className="w-5 h-5 text-blue-500 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium mb-1">{notification.message}</p>
                      {notification.estimatedDelivery && (
                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-1">
                          <Clock className="w-4 h-4" />
                          <span>Estimated Delivery: {notification.estimatedDelivery}</span>
                        </div>
                      )}
                      <p className="text-xs text-gray-500">{new Date(notification.date).toLocaleString()}</p>
                    </div>
                  </div>
                  {!notification.read && (
                    <div className="mt-2 flex justify-end">
                      <span className="text-xs text-blue-600 font-medium">Click to mark as read</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Bottom-right "Clippy" style customer service popup (users)
const CustomerServiceWidget = ({ currentUser, onSubmit }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
    email: currentUser?.email || '',
    description: '',
    question: ''
  });
  const [sent, setSent] = useState(false);

  const handleSend = () => {
    if (!form.email.trim() || !form.description.trim() || !form.question.trim()) return;
    onSubmit({
      email: form.email.trim(),
      description: form.description.trim(),
      question: form.question.trim()
    });
    setSent(true);
    setForm({ email: currentUser?.email || form.email, description: '', question: '' });
    setTimeout(() => setSent(false), 2500);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {isOpen && (
        <div className="w-[340px] bg-white shadow-2xl rounded-2xl border overflow-hidden mb-3">
          <div className="flex items-center justify-between px-4 py-3 bg-gray-900 text-white">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              <span className="font-bold">Customer Service</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-gray-800 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 space-y-3">
            {sent && (
              <div className="text-sm bg-green-50 text-green-700 border border-green-200 rounded-lg p-2">
                Message sent to admin ✅
              </div>
            )}
            <div>
              <label className="block text-xs font-medium mb-1">Email</label>
              <input
                value={form.email}
                onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                type="email"
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="you@email.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Description</label>
              <input
                value={form.description}
                onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                type="text"
                className="w-full px-3 py-2 border rounded-lg"
                placeholder="e.g., Order issue, Payment, Shipping..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Question</label>
              <textarea
                value={form.question}
                onChange={(e) => setForm(prev => ({ ...prev, question: e.target.value }))}
                className="w-full px-3 py-2 border rounded-lg min-h-[90px]"
                placeholder="Tell us what's going on..."
              />
            </div>
            <button
              onClick={handleSend}
              className={`w-full py-2 rounded-lg font-bold text-white flex items-center justify-center gap-2 ${
                form.email.trim() && form.description.trim() && form.question.trim()
                  ? 'bg-blue-500 hover:bg-blue-600'
                  : 'bg-gray-300 cursor-not-allowed'
              }`}
              disabled={!form.email.trim() || !form.description.trim() || !form.question.trim()}
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(v => !v)}
        className="w-14 h-14 rounded-full shadow-2xl bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center"
        title="Customer Service"
      >
        <MessageCircle className="w-7 h-7" />
      </button>
    </div>
  );
};

// Admin inbox view for support messages
const AdminSupportInbox = ({ messages, onMarkAsRead, onReply, onDelete }) => {
  const [drafts, setDrafts] = useState({});

  const sorted = (messages || []).slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div>
      <h1 className="text-3xl font-bold mb-2">Support Inbox</h1>
      <p className="text-gray-600 mb-6">Customer questions from the Clippy widget</p>

      {sorted.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h2 className="text-xl font-bold mb-2">No messages</h2>
          <p className="text-gray-600">New customer questions will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sorted.map((m) => (
            <div key={m.id} className={`bg-white rounded-lg shadow-md p-6 border ${m.read ? 'border-gray-200' : 'border-blue-300'}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-lg">{m.userEmail}</h3>
                    {!m.read && <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">New</span>}
                  </div>
                  <p className="text-sm text-gray-600 mt-1"><strong>Description:</strong> {m.description}</p>
                  <p className="text-sm text-gray-600 mt-1"><strong>Question:</strong> {m.question}</p>
                  <p className="text-xs text-gray-500 mt-2">{new Date(m.date).toLocaleString()}</p>
                </div>

                <div className="flex items-center gap-2">
                  {!m.read && (
                    <button
                      onClick={() => onMarkAsRead(m.id)}
                      className="px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-black"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(m.id)}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {(m.replies || []).length > 0 && (
                <div className="mt-4 bg-gray-50 border rounded-lg p-4">
                  <p className="font-medium mb-2">Replies</p>
                  <div className="space-y-2">
                    {(m.replies || []).slice().reverse().map((r) => (
                      <div key={r.id} className="text-sm">
                        <p className="text-gray-900">{r.text}</p>
                        <p className="text-xs text-gray-500">{new Date(r.date).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-3">
                <textarea
                  value={drafts[m.id] || ''}
                  onChange={(e) => setDrafts(prev => ({ ...prev, [m.id]: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg min-h-[90px]"
                  placeholder="Write a reply to the customer..."
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => {
                      const text = (drafts[m.id] || '').trim();
                      if (!text) return;
                      onReply(m.id, text);
                      setDrafts(prev => ({ ...prev, [m.id]: '' }));
                    }}
                    className={`px-4 py-2 rounded-lg font-bold text-white flex items-center gap-2 ${
                      (drafts[m.id] || '').trim() ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-300 cursor-not-allowed'
                    }`}
                    disabled={!(drafts[m.id] || '').trim()}
                  >
                    <Send className="w-4 h-4" />
                    Reply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const UserOrders = ({ orders }) => {
  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <h2 className="text-xl font-bold mb-2">No Orders Yet</h2>
        <p className="text-gray-600">Start shopping to see your orders here!</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg">Order #{order.id}</h3>
                <p className="text-sm text-gray-600">{new Date(order.date).toLocaleDateString()}</p>
                {order.estimatedDelivery && (
                  <div className="flex items-center gap-2 text-sm text-green-600 mt-1">
                    <Clock className="w-4 h-4" />
                    <span>Est. Delivery: {new Date(order.estimatedDelivery).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                order.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                order.status === 'Declined' ? 'bg-red-100 text-red-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {order.status}
              </span>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Items:</h4>
              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.name} (Size {item.size}) x{item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t mt-3 pt-3">
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>
              <div className="mt-4 text-sm text-gray-600">
                <p><strong>Shipping to:</strong> {order.fullName}</p>
                <p>{order.address}, {order.city}, {order.state} {order.zipCode}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminOrders = ({ orders, onOrderAction }) => {
  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <h2 className="text-xl font-bold mb-2">No Orders Yet</h2>
        <p className="text-gray-600">Orders will appear here once customers make purchases</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">All Orders ({orders.length})</h1>
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg">Order #{order.id}</h3>
                <p className="text-sm text-gray-600">Customer: {order.userEmail}</p>
                <p className="text-sm text-gray-600">{new Date(order.date).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                  order.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                  order.status === 'Declined' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {order.status}
                </span>
                {(order.status === 'Confirmed' || order.status === 'Declined') && (
                  <button
                    onClick={() => onOrderAction(order.id, 'delete')}
                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                    title="Delete order"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Items:</h4>
              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.name} (Size {item.size}) x{item.quantity}</span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t mt-3 pt-3 space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Subtotal</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax</span>
                  <span>${order.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>
              <div className="mt-4 text-sm">
                <p className="font-medium mb-1">Shipping Information:</p>
                <p>{order.fullName}</p>
                <p>{order.address}</p>
                <p>{order.city}, {order.state} {order.zipCode}</p>
                <p>Phone: {order.phone}</p>
                <p>Email: {order.email}</p>
              </div>
              {order.status === 'Pending' && (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => onOrderAction(order.id, 'accept')}
                    className="flex-1 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Accept Order
                  </button>
                  <button
                    onClick={() => onOrderAction(order.id, 'decline')}
                    className="flex-1 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-5 h-5" />
                    Decline Order
                  </button>
                </div>
              )}
              {order.status === 'Confirmed' && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2 text-sm text-green-800">
                  <CheckCircle className="w-5 h-5" />
                  <span>Order accepted - Customer notified with delivery estimate</span>
                </div>
              )}
              {order.status === 'Declined' && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-sm text-red-800">
                  <XCircle className="w-5 h-5" />
                  <span>Order declined - Customer notified</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const InventoryManagement = ({ shoes, setShoes }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newShoe, setNewShoe] = useState({
    name: '',
    brand: '',
    price: '',
    sizes: '',
    rating: '4.0',
    image: '',
    quantity: ''
  });

  const [editingShoe, setEditingShoe] = useState(null);
  const [editShoe, setEditShoe] = useState({
    name: '',
    brand: '',
    price: '',
    sizes: '',
    rating: '4.0',
    image: '',
    quantity: ''
  });

  const openEdit = (shoe) => {
    setEditingShoe(shoe);
    setEditShoe({
      name: shoe.name || '',
      brand: shoe.brand || '',
      price: String(shoe.price ?? ''),
      sizes: (shoe.sizes || []).join(', '),
      rating: String(shoe.rating ?? '4.0'),
      image: shoe.image || '',
      quantity: String(shoe.quantity ?? '')
    });
  };

  const handleSaveEdit = () => {
    if (!editingShoe) return;

    if (!editShoe.name || !editShoe.brand || !editShoe.price || !editShoe.sizes || !editShoe.image || !editShoe.quantity) {
      alert('Please fill in all fields');
      return;
    }

    const sizesArray = editShoe.sizes.split(',').map(s => parseInt(s.trim())).filter(s => !isNaN(s));
    if (sizesArray.length === 0) {
      alert('Please enter valid sizes (comma-separated numbers)');
      return;
    }

    const priceNumber = parseFloat(editShoe.price);
    if (isNaN(priceNumber) || priceNumber <= 0) {
      alert('Please enter a valid price');
      return;
    }

    const quantityNumber = parseInt(editShoe.quantity);
    if (isNaN(quantityNumber) || quantityNumber < 0) {
      alert('Please enter a valid quantity');
      return;
    }

    setShoes(prev => prev.map(shoe => {
      if (shoe.id === editingShoe.id) {
        const updated = {
          ...shoe,
          name: editShoe.name,
          brand: editShoe.brand,
          price: priceNumber,
          sizes: sizesArray,
          rating: parseFloat(editShoe.rating) || shoe.rating,
          image: editShoe.image,
          quantity: quantityNumber,
          inStock: quantityNumber > 0
        };
        return updated;
      }
      return shoe;
    }));

    setEditingShoe(null);
  };

  const handleAddShoe = () => {
    if (!newShoe.name || !newShoe.brand || !newShoe.price || !newShoe.sizes || !newShoe.image || !newShoe.quantity) {
      alert('Please fill in all fields');
      return;
    }

    const sizesArray = newShoe.sizes.split(',').map(s => parseInt(s.trim())).filter(s => !isNaN(s));
    if (sizesArray.length === 0) {
      alert('Please enter valid sizes (comma-separated numbers)');
      return;
    }

    const shoe = {
      id: Date.now(),
      name: newShoe.name,
      brand: newShoe.brand,
      price: parseFloat(newShoe.price),
      sizes: sizesArray,
      rating: parseFloat(newShoe.rating),
      image: newShoe.image,
      inStock: true,
      quantity: parseInt(newShoe.quantity)
    };

    setShoes(prev => [...prev, shoe]);
    setNewShoe({ name: '', brand: '', price: '', sizes: '', rating: '4.0', image: '', quantity: '' });
    setIsAdding(false);
  };

  const handleDeleteShoe = (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setShoes(prev => prev.filter(s => s.id !== id));
    }
  };

  const handleUpdateQuantity = (id, newQuantity) => {
    setShoes(prev => prev.map(s => 
      s.id === id ? { ...s, quantity: newQuantity, inStock: newQuantity > 0 } : s
    ));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Inventory Management</h1>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg flex items-center gap-2 hover:bg-blue-600"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </button>
      </div>

      {isAdding && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Add New Product</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Product Name"
              value={newShoe.name}
              onChange={(e) => setNewShoe({...newShoe, name: e.target.value})}
              className="px-3 py-2 border rounded-lg"
            />
            <input
              type="text"
              placeholder="Brand"
              value={newShoe.brand}
              onChange={(e) => setNewShoe({...newShoe, brand: e.target.value})}
              className="px-3 py-2 border rounded-lg"
            />
            <input
              type="number"
              placeholder="Price"
              value={newShoe.price}
              onChange={(e) => setNewShoe({...newShoe, price: e.target.value})}
              className="px-3 py-2 border rounded-lg"
              step="0.01"
            />
            <input
              type="text"
              placeholder="Sizes (comma-separated, e.g., 7,8,9,10)"
              value={newShoe.sizes}
              onChange={(e) => setNewShoe({...newShoe, sizes: e.target.value})}
              className="px-3 py-2 border rounded-lg"
            />
            <input
              type="number"
              placeholder="Rating (0-5)"
              value={newShoe.rating}
              onChange={(e) => setNewShoe({...newShoe, rating: e.target.value})}
              className="px-3 py-2 border rounded-lg"
              step="0.1"
              min="0"
              max="5"
            />
            <input
              type="number"
              placeholder="Quantity"
              value={newShoe.quantity}
              onChange={(e) => setNewShoe({...newShoe, quantity: e.target.value})}
              className="px-3 py-2 border rounded-lg"
              min="0"
            />
            <input
              type="text"
              placeholder="Image URL"
              value={newShoe.image}
              onChange={(e) => setNewShoe({...newShoe, image: e.target.value})}
              className="px-3 py-2 border rounded-lg md:col-span-2"
            />
          </div>
          <div className="flex gap-3 mt-4">
            <button
              onClick={handleAddShoe}
              className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Add Product
            </button>
            <button
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Product</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Brand</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Price</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Quantity</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shoes.map(shoe => (
              <tr key={shoe.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img src={shoe.image} alt={shoe.name} className="w-12 h-12 object-cover rounded" />
                    <span className="font-medium">{shoe.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">{shoe.brand}</td>
                <td className="px-4 py-3 text-sm font-medium">${shoe.price}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpdateQuantity(shoe.id, Math.max(0, shoe.quantity - 1))}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 bg-gray-100 rounded min-w-[40px] text-center">{shoe.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(shoe.id, shoe.quantity + 1)}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    shoe.inStock ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {shoe.inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => openEdit(shoe)}
                      className="text-blue-500 hover:text-blue-700"
                      title="Edit product"
                    >
                      <Pencil className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteShoe(shoe.id)}
                      className="text-red-500 hover:text-red-700"
                      title="Delete product"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingShoe && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setEditingShoe(null)} />
          <div className="relative min-h-screen flex items-center justify-center p-4">
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl">
              <div className="border-b p-6 flex items-center justify-between">
                <h3 className="text-xl font-bold">Edit Product</h3>
                <button onClick={() => setEditingShoe(null)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="w-6 h-6" /></button>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Product Name</label>
                    <input
                      type="text"
                      value={editShoe.name}
                      onChange={(e) => setEditShoe({ ...editShoe, name: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Brand</label>
                    <input
                      type="text"
                      value={editShoe.brand}
                      onChange={(e) => setEditShoe({ ...editShoe, brand: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Price</label>
                    <input
                      type="number"
                      value={editShoe.price}
                      onChange={(e) => setEditShoe({ ...editShoe, price: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      step="0.01"
                      min="0"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Sizes (comma-separated)</label>
                    <input
                      type="text"
                      value={editShoe.sizes}
                      onChange={(e) => setEditShoe({ ...editShoe, sizes: e.target.value })}
                      placeholder="7, 8, 9, 10"
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Rating</label>
                    <input
                      type="number"
                      value={editShoe.rating}
                      onChange={(e) => setEditShoe({ ...editShoe, rating: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      min="0"
                      max="5"
                      step="0.1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Quantity</label>
                    <input
                      type="number"
                      value={editShoe.quantity}
                      onChange={(e) => setEditShoe({ ...editShoe, quantity: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                      min="0"
                      step="1"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1">Image URL</label>
                    <input
                      type="text"
                      value={editShoe.image}
                      onChange={(e) => setEditShoe({ ...editShoe, image: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={handleSaveEdit}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setEditingShoe(null)}
                    className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default App;