import React, { useState } from 'react';
import { MessageCircle, Send, Trash2 } from 'lucide-react';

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

export default AdminSupportInbox;
