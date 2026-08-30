import { useState } from 'react';
import API from '../api/axios';

const s = {
  card: { background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '1.25rem', fontFamily: 'sans-serif' },
  name: { color: '#f1f5f9', fontWeight: 700, margin: '0 0 0.5rem' },
  msg: { color: '#94a3b8', fontSize: '0.85rem', margin: '0 0 0.75rem' },
  badge: (status) => ({ display: 'inline-block', padding: '0.2rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: status === 'accepted' ? '#052e16' : status === 'rejected' ? '#450a0a' : '#1e1b4b', color: status === 'accepted' ? '#86efac' : status === 'rejected' ? '#fca5a5' : '#a5b4fc', border: `1px solid ${status === 'accepted' ? '#166534' : status === 'rejected' ? '#991b1b' : '#3730a3'}` }),
  btnRow: { display: 'flex', gap: '0.5rem', marginTop: '0.75rem' },
  accept: { background: '#166534', color: '#86efac', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  reject: { background: '#450a0a', color: '#fca5a5', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  chatBox: { marginTop: '1rem', borderTop: '1px solid #334155', paddingTop: '1rem' },
  msgBubble: (isMine) => ({ background: isMine ? '#312e81' : '#0f172a', color: '#f1f5f9', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.85rem', maxWidth: '80%', marginLeft: isMine ? 'auto' : 0, marginBottom: '0.5rem' }),
  chatInput: { display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }
};

export default function RequestCard({ req, type, currentUserId, onUpdate }) {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');

  const otherUser = type === 'sent' ? req.receiver : req.sender;

  const updateStatus = async (status) => {
    await API.put(`/requests/${req.id}`, { status });
    onUpdate();
  };

  const loadChat = async () => {
    const { data } = await API.get(`/requests/${req.id}/messages`);
    setMessages(data);
    setChatOpen(true);
  };

  const sendMsg = async () => {
    if (!newMsg.trim()) return;
    const { data } = await API.post(`/requests/${req.id}/message`, { text: newMsg });
    setMessages(data.messages);
    setNewMsg('');
  };

  return (
    <div style={s.card}>
      <p style={s.name}>{type === 'sent' ? '📤 To: ' : '📥 From: '}{otherUser?.name}</p>
      {req.message && <p style={s.msg}>"{req.message}"</p>}
      <span style={s.badge(req.status)}>{req.status.toUpperCase()}</span>

      {type === 'received' && req.status === 'pending' && (
        <div style={s.btnRow}>
          <button style={s.accept} onClick={() => updateStatus('accepted')}>✓ Accept</button>
          <button style={s.reject} onClick={() => updateStatus('rejected')}>✗ Reject</button>
        </div>
      )}

      {req.status === 'accepted' && (
        <div style={s.chatBox}>
          {!chatOpen ? (
            <button style={{ ...s.accept, background: '#1e3a5f', color: '#60a5fa', border: '1px solid #2563eb' }} onClick={loadChat}>💬 Open Chat</button>
          ) : (
            <>
              <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {messages.map((m, i) => (
                  <div key={i} style={s.msgBubble(m.sender?.id === currentUserId || m.sender === currentUserId)}>
                    <strong style={{ fontSize: '0.7rem', display: 'block', opacity: 0.6 }}>{m.sender?.name || 'You'}</strong>
                    {m.text}
                  </div>
                ))}
              </div>
              <div style={s.chatInput}>
                <input value={newMsg} onChange={e => setNewMsg(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMsg()} placeholder="Type a message..." style={{ flex: 1, background: '#0f172a', border: '1px solid #334155', color: '#f1f5f9', borderRadius: '6px', padding: '0.5rem', fontFamily: 'sans-serif', fontSize: '0.85rem' }} />
                <button style={s.accept} onClick={sendMsg}>Send</button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}