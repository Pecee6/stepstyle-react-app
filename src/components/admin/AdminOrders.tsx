import React from 'react';
import { CheckCircle, Package, Trash2, XCircle } from 'lucide-react';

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

export default AdminOrders;
