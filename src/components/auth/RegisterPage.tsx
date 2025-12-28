import React, { useState } from 'react';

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

export default RegisterPage;
