import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';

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

export default InventoryManagement;
