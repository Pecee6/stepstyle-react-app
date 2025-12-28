import React, { useState } from 'react';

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

export default LoginPage;
