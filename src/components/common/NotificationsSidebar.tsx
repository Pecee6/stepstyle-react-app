import React from 'react';
import { CheckCircle, Clock, Mail, Package, X, XCircle } from 'lucide-react';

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

export default NotificationsSidebar;
