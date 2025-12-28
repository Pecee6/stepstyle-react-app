import React, { useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';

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

export default CustomerServiceWidget;
