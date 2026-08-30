import { useEffect, useRef, useState } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';

var BASE_URL = 'http://localhost:5000';

function getIcon(mime) {
  if (!mime) return '📎';
  if (mime.indexOf('pdf') !== -1) return '📄';
  if (mime.indexOf('word') !== -1 || mime.indexOf('document') !== -1) return '📝';
  if (mime.indexOf('sheet') !== -1 || mime.indexOf('excel') !== -1) return '📊';
  if (mime.indexOf('presentation') !== -1) return '📑';
  if (mime.indexOf('zip') !== -1 || mime.indexOf('rar') !== -1) return '🗜️';
  return '📎';
}

function FileMessage(props) {
  var m = props.m;
  var isMine = props.isMine;
  var isImage = m.type === 'image';
  var sizeKB = m.fileSize ? (m.fileSize / 1024).toFixed(1) + ' KB' : '';

  if (isImage) {
    return (
      <div>
        <img
          src={BASE_URL + m.fileUrl}
          alt={m.fileName}
          style={{ maxWidth: '220px', borderRadius: '8px', display: 'block', cursor: 'pointer' }}
          onClick={function() { window.open(BASE_URL + m.fileUrl, '_blank'); }}
        />
        <p style={{ fontSize: '0.7rem', color: isMine ? 'rgba(255,255,255,0.6)' : '#94a3b8', margin: '4px 0 0' }}>
          {m.fileName}
        </p>
      </div>
    );
  }

  return (
    <a href={BASE_URL + m.fileUrl} target="_blank" rel="noreferrer" download={m.fileName} style={{ textDecoration: 'none' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        background: isMine ? 'rgba(255,255,255,0.1)' : '#f1f5f9',
        border: '1px solid ' + (isMine ? 'rgba(255,255,255,0.2)' : '#e2e8f0'),
        borderRadius: '10px', padding: '10px 14px', cursor: 'pointer', minWidth: '180px',
      }}>
        <span style={{ fontSize: '28px', lineHeight: 1 }}>{getIcon(m.fileMimeType)}</span>
        <div>
          <p style={{ margin: 0, fontSize: '0.82rem', fontWeight: 600, color: isMine ? 'white' : '#0f172a', wordBreak: 'break-all' }}>
            {m.fileName}
          </p>
          <p style={{ margin: '2px 0 0', fontSize: '0.7rem', color: isMine ? 'rgba(255,255,255,0.6)' : '#94a3b8' }}>
            {sizeKB} — Click to download
          </p>
        </div>
      </div>
    </a>
  );
}

export default function Requests() {
  var authData = useAuth();
  var user = authData.user;

  var tabState = useState('received');
  var tab = tabState[0];
  var setTab = tabState[1];

  var sentState = useState([]);
  var sent = sentState[0];
  var setSent = sentState[1];

  var receivedState = useState([]);
  var received = receivedState[0];
  var setReceived = receivedState[1];

  var chatOpenState = useState(null);
  var chatOpen = chatOpenState[0];
  var setChatOpen = chatOpenState[1];

  var messagesState = useState([]);
  var messages = messagesState[0];
  var setMessages = messagesState[1];

  var newMsgState = useState('');
  var newMsg = newMsgState[0];
  var setNewMsg = newMsgState[1];

  var uploadingState = useState(false);
  var uploading = uploadingState[0];
  var setUploading = uploadingState[1];

  var fileInputRef = useRef(null);
  var messagesEndRef = useRef(null);

  function load() {
    Promise.all([
      API.get('/requests/sent'),
      API.get('/requests/received'),
    ]).then(function(results) {
      setSent(results[0].data);
      setReceived(results[1].data);
    }).catch(function(e) {
      console.error(e);
    });
  }

  useEffect(function() {
    load();
  }, []);

  useEffect(function() {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  function updateStatus(id, status) {
    API.put('/requests/' + id, { status: status }).then(function() {
      load();
    }).catch(function(e) {
      console.error(e);
    });
  }

  function openChat(req) {
    API.get('/requests/' + req.id + '/messages').then(function(res) {
      setMessages(Array.isArray(res.data) ? res.data : []);
      setChatOpen(req);
    }).catch(function() {
      setMessages([]);
      setChatOpen(req);
    });
  }

  function closeChat() {
    setChatOpen(null);
    setMessages([]);
    setNewMsg('');
  }

  function sendMsg() {
    if (!newMsg.trim() || !chatOpen) return;
    var text = newMsg;
    setNewMsg('');
    API.post('/requests/' + chatOpen.id + '/message', { text: text }).then(function(res) {
      setMessages(res.data.messages || []);
    }).catch(function() {
      setNewMsg(text);
    });
  }

  function handleFileUpload(e) {
    var file = e.target.files && e.target.files[0];
    if (!file || !chatOpen) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be under 10MB');
      return;
    }
    setUploading(true);
    var formData = new FormData();
    formData.append('file', file);
    API.post('/requests/' + chatOpen.id + '/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(function(res) {
      setMessages(res.data.messages || []);
      setUploading(false);
    }).catch(function(err) {
      alert('Upload failed. Try again.');
      console.error(err);
      setUploading(false);
    });
    e.target.value = '';
  }

  var list = tab === 'sent' ? sent : received;
  var pendingCount = received.filter(function(r) { return r.status === 'pending'; }).length;

  var statusCfg = {
    pending:  { bg: '#fffbeb', border: '#fde68a', color: '#d97706', label: 'Pending' },
    accepted: { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d', label: 'Accepted' },
    rejected: { bg: '#fef2f2', border: '#fecaca', color: '#dc2626', label: 'Rejected' },
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fc', padding: '2rem' }}>

      <h2 style={{ color: '#0f172a', fontSize: '1.7rem', fontWeight: 800, marginBottom: '1.5rem', letterSpacing: '-0.4px' }}>
        Swap Requests
      </h2>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        <button
          onClick={function() { setTab('received'); }}
          style={{
            background: tab === 'received' ? '#0f172a' : '#ffffff',
            color: tab === 'received' ? 'white' : '#64748b',
            border: '1px solid ' + (tab === 'received' ? '#0f172a' : '#e2e8f0'),
            borderRadius: '10px', padding: '0.55rem 1.4rem',
            cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
          }}
        >
          Received {pendingCount > 0 ? '(' + pendingCount + ')' : ''}
        </button>
        <button
          onClick={function() { setTab('sent'); }}
          style={{
            background: tab === 'sent' ? '#0f172a' : '#ffffff',
            color: tab === 'sent' ? 'white' : '#64748b',
            border: '1px solid ' + (tab === 'sent' ? '#0f172a' : '#e2e8f0'),
            borderRadius: '10px', padding: '0.55rem 1.4rem',
            cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
          }}
        >
          Sent ({sent.length})
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '680px' }}>
        {list.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <p style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📭</p>
            <p style={{ color: '#94a3b8' }}>No {tab} requests yet.</p>
          </div>
        ) : list.map(function(req) {
          var other = tab === 'sent' ? req.receiver : req.sender;
          var cfg = statusCfg[req.status] || statusCfg.pending;
          var isThisChatOpen = chatOpen && chatOpen.id === req.id;

          return (
            <div key={req.id} style={{
              background: '#ffffff', border: '1px solid #e2e8f0',
              borderRadius: '16px', padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '10px', background: '#0f172a',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '13px', fontWeight: 700, color: 'white', flexShrink: 0,
                  }}>
                    {other && other.name ? other.name[0].toUpperCase() : '?'}
                  </div>
                  <div>
                    <p style={{ color: '#0f172a', fontWeight: 700, margin: 0 }}>
                      {other ? other.name : 'Unknown'}
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.78rem', margin: 0 }}>
                      {tab === 'sent' ? 'Sent by you' : 'Received'}
                    </p>
                  </div>
                </div>
                <span style={{
                  background: cfg.bg, border: '1px solid ' + cfg.border,
                  color: cfg.color, borderRadius: '20px',
                  padding: '4px 12px', fontSize: '0.75rem', fontWeight: 700,
                }}>
                  {cfg.label}
                </span>
              </div>

              {req.message ? (
                <div style={{
                  background: '#f8f9fc', border: '1px solid #e2e8f0',
                  borderRadius: '10px', padding: '0.75rem',
                  color: '#64748b', fontSize: '0.85rem',
                  marginBottom: '0.75rem', fontStyle: 'italic',
                }}>
                  "{req.message}"
                </div>
              ) : null}

              {req.rating > 0 ? (
                <div style={{ marginBottom: '0.75rem' }}>
                  <StarRating value={req.rating} readonly={true} size={16} />
                </div>
              ) : null}

              {tab === 'received' && req.status === 'pending' ? (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <button
                    onClick={function() { updateStatus(req.id, 'accepted'); }}
                    style={{ flex: 1, background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '0.6rem', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Accept
                  </button>
                  <button
                    onClick={function() { updateStatus(req.id, 'rejected'); }}
                    style={{ flex: 1, background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '10px', padding: '0.6rem', cursor: 'pointer', fontWeight: 600 }}
                  >
                    Reject
                  </button>
                </div>
              ) : null}

              {req.status === 'accepted' ? (
                <div style={{ marginTop: '0.75rem' }}>
                  {!isThisChatOpen ? (
                    <button
                      onClick={function() { openChat(req); }}
                      style={{
                        background: '#f1f5f9', color: '#334155',
                        border: '1px solid #e2e8f0', borderRadius: '10px',
                        padding: '0.55rem 1.25rem', cursor: 'pointer',
                        fontWeight: 600, fontSize: '0.85rem',
                      }}
                    >
                      Open Chat
                    </button>
                  ) : (
                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                        <p style={{ color: '#0f172a', fontWeight: 600, fontSize: '0.85rem', margin: 0 }}>
                          Chat with {other ? other.name : ''}
                        </p>
                        <button
                          onClick={closeChat}
                          style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                          Close
                        </button>
                      </div>

                      <div style={{
                        height: '260px', overflowY: 'auto',
                        display: 'flex', flexDirection: 'column',
                        gap: '8px', padding: '12px',
                        background: '#f8f9fc', borderRadius: '12px',
                        marginBottom: '10px', border: '1px solid #e2e8f0',
                      }}>
                        {messages.length === 0 ? (
                          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <p style={{ color: '#cbd5e1', fontSize: '0.85rem', textAlign: 'center' }}>
                              No messages yet. Say hi!
                            </p>
                          </div>
                        ) : messages.map(function(m, i) {
                          var senderId = m.sender && m.sender.id ? m.sender.id : m.sender;
                          var isMine = senderId && user && senderId.toString() === user.id.toString();
                          return (
                            <div key={i} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                              <div style={{
                                background: isMine ? '#0f172a' : '#ffffff',
                                color: isMine ? 'white' : '#0f172a',
                                padding: m.type && m.type !== 'text' ? '8px' : '8px 12px',
                                borderRadius: '10px', maxWidth: '78%',
                                border: isMine ? 'none' : '1px solid #e2e8f0',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                              }}>
                                <p style={{ fontSize: '0.68rem', opacity: 0.55, margin: '0 0 4px', fontWeight: 600 }}>
                                  {isMine ? 'You' : (m.sender && m.sender.name ? m.sender.name : 'Other')}
                                </p>
                                {m.type && m.type !== 'text' ? (
                                  <FileMessage m={m} isMine={isMine} />
                                ) : (
                                  <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.4 }}>{m.text}</p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                        <div ref={messagesEndRef} />
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          style={{ display: 'none' }}
                          accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip,.rar"
                        />
                        <button
                          onClick={function() { if (fileInputRef.current) fileInputRef.current.click(); }}
                          disabled={uploading}
                          style={{
                            width: '38px', height: '38px',
                            background: '#f1f5f9', border: '1px solid #e2e8f0',
                            borderRadius: '10px', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '18px', flexShrink: 0,
                            opacity: uploading ? 0.5 : 1,
                          }}
                        >
                          {uploading ? '⏳' : '📎'}
                        </button>

                        <input
                          value={newMsg}
                          onChange={function(e) { setNewMsg(e.target.value); }}
                          onKeyDown={function(e) {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              sendMsg();
                            }
                          }}
                          placeholder="Type a message..."
                          style={{
                            flex: 1, background: '#f8f9fc',
                            border: '1px solid #e2e8f0', color: '#0f172a',
                            borderRadius: '10px', padding: '0.6rem 0.9rem',
                            fontSize: '0.85rem', outline: 'none',
                          }}
                        />
                        <button
                          onClick={sendMsg}
                          style={{
                            background: '#0f172a', color: 'white',
                            border: 'none', borderRadius: '10px',
                            padding: '0.6rem 1.2rem',
                            cursor: 'pointer', fontWeight: 600, fontSize: '0.9rem',
                            flexShrink: 0,
                          }}
                        >
                          Send
                        </button>
                      </div>

                      <p style={{ color: '#cbd5e1', fontSize: '0.72rem', margin: '6px 0 0', textAlign: 'center' }}>
                        Supports: Images, PDF, Word, Excel, PPT, ZIP (max 10MB)
                      </p>

                    </div>
                  )}
                </div>
              ) : null}

            </div>
          );
        })}
      </div>
    </div>
  );
}
