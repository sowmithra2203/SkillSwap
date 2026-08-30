import { useState } from 'react';
import API from '../api/axios';

export default function UserCard({ user }) {
  var sentState = useState(false);
  var sent = sentState[0];
  var setSent = sentState[1];

  var msgState = useState('');
  var msg = msgState[0];
  var setMsg = msgState[1];

  var ratingState = useState(0);
  var rating = ratingState[0];
  var setRating = ratingState[1];

  var hoverState = useState(0);
  var hover = hoverState[0];
  var setHover = hoverState[1];

  var loadingState = useState(false);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  // FIX: skillsOffered / skillsWanted — always safe array
  var skillsOffered = [];
  if (Array.isArray(user.skillsOffered)) {
    skillsOffered = user.skillsOffered;
  } else if (typeof user.skillsOffered === 'string') {
    try { skillsOffered = JSON.parse(user.skillsOffered); } catch (e) { skillsOffered = []; }
  }

  var skillsWanted = [];
  if (Array.isArray(user.skillsWanted)) {
    skillsWanted = user.skillsWanted;
  } else if (typeof user.skillsWanted === 'string') {
    try { skillsWanted = JSON.parse(user.skillsWanted); } catch (e) { skillsWanted = []; }
  }

  var initials = user.name
    ? user.name.split(' ').map(function(n) { return n[0]; }).join('').toUpperCase().slice(0, 2)
    : '?';

  var avatarColors = ['#0f172a', '#1e3a5f', '#14532d', '#3b0764', '#7c2d12'];
  var colorIdx = user.name ? user.name.charCodeAt(0) % avatarColors.length : 0;

  function sendRequest() {
    if (!msg.trim()) {
      alert('Please write a message!');
      return;
    }
    setLoading(true);
    API.post('/requests', { receiverId: user.id, message: msg, rating: rating })
      .then(function() {
        setSent(true);
        setLoading(false);
      })
      .catch(function(e) {
        alert(e.response && e.response.data ? e.response.data.msg : 'Error sending request');
        setLoading(false);
      });
  }

  return (
    <div
      style={{
        background: '#ffffff', border: '1px solid #e2e8f0',
        borderRadius: '16px', padding: '1.5rem',
        display: 'flex', flexDirection: 'column', gap: '1rem',
        transition: 'all 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      }}
      onMouseEnter={function(e) { e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={function(e) { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: '46px', height: '46px', borderRadius: '12px',
          background: avatarColors[colorIdx],
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '15px', fontWeight: 700, color: 'white', flexShrink: 0,
        }}>{initials}</div>
        <div style={{ flex: 1 }}>
          <p style={{ color: '#0f172a', fontWeight: 700, fontSize: '0.98rem', margin: 0 }}>{user.name}</p>
          {user.bio ? <p style={{ color: '#94a3b8', fontSize: '0.78rem', margin: '2px 0 0' }}>{user.bio}</p> : null}
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginTop: '5px' }}>
            {[1,2,3,4,5].map(function(s) {
              return (
                <span key={s} style={{ fontSize: '13px', color: s <= Math.round(user.avgRating || 0) ? '#f59e0b' : '#e2e8f0', lineHeight: 1 }}>★</span>
              );
            })}
            <span style={{ color: '#94a3b8', fontSize: '0.72rem', marginLeft: '4px' }}>
              {user.avgRating > 0 ? user.avgRating + ' (' + user.totalRatings + ' ratings)' : 'No ratings yet'}
            </span>
          </div>
        </div>
        <span style={{
          background: '#f8f9fc', border: '1px solid #e2e8f0',
          borderRadius: '20px', padding: '3px 10px',
          fontSize: '0.68rem', color: '#64748b', fontWeight: 600,
        }}>MEMBER</span>
      </div>

      {/* Offers */}
      <div>
        <p style={{ color: '#64748b', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '7px' }}>Offers</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {skillsOffered.length > 0
            ? skillsOffered.map(function(sk) {
                return (
                  <span key={sk} style={{ background: '#f1f5f9', color: '#334155', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '4px 10px', fontSize: '0.78rem', fontWeight: 500 }}>{sk}</span>
                );
              })
            : <span style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>Nothing listed</span>}
        </div>
      </div>

      {/* Wants */}
      <div>
        <p style={{ color: '#64748b', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '7px' }}>Wants to Learn</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
          {skillsWanted.length > 0
            ? skillsWanted.map(function(sk) {
                return (
                  <span key={sk} style={{ background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', borderRadius: '6px', padding: '4px 10px', fontSize: '0.78rem', fontWeight: 500 }}>{sk}</span>
                );
              })
            : <span style={{ color: '#cbd5e1', fontSize: '0.8rem' }}>Nothing listed</span>}
        </div>
      </div>

      <div style={{ height: '1px', background: '#f1f5f9' }} />

      {/* Send Request */}
      {sent ? (
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '0.75rem', textAlign: 'center', color: '#15803d', fontSize: '0.9rem', fontWeight: 600 }}>
          Request Sent! ✓
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Star Rating */}
          <div>
            <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '6px', fontWeight: 500 }}>Rate this profile</p>
            <div style={{ display: 'flex', gap: '4px' }}>
              {[1,2,3,4,5].map(function(s) {
                return (
                  <span
                    key={s}
                    onClick={function() { setRating(s); }}
                    onMouseEnter={function() { setHover(s); }}
                    onMouseLeave={function() { setHover(0); }}
                    style={{
                      fontSize: '22px', cursor: 'pointer', lineHeight: 1,
                      color: s <= (hover || rating) ? '#f59e0b' : '#e2e8f0',
                      transition: 'color 0.15s',
                    }}
                  >★</span>
                );
              })}
            </div>
          </div>
          <input
            value={msg}
            onChange={function(e) { setMsg(e.target.value); }}
            placeholder="Write a message..."
            style={{
              background: '#f8f9fc', border: '1px solid #e2e8f0',
              color: '#0f172a', borderRadius: '10px',
              padding: '0.65rem 0.9rem', fontSize: '0.85rem',
              outline: 'none', width: '100%', boxSizing: 'border-box',
            }}
          />
          <button
            onClick={sendRequest}
            disabled={loading}
            style={{
              background: '#0f172a', color: 'white', border: 'none',
              padding: '0.7rem', borderRadius: '10px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem', fontWeight: 600,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Sending...' : 'Send Swap Request'}
          </button>
        </div>
      )}
    </div>
  );
}
