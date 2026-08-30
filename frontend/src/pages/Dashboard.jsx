import { useEffect, useState } from 'react';
import API from '../api/axios';
import UserCard from '../components/UserCard';

export default function Dashboard() {
  var usersState = useState([]);
  var users = usersState[0];
  var setUsers = usersState[1];

  var searchState = useState('');
  var search = searchState[0];
  var setSearch = searchState[1];

  var loadingState = useState(true);
  var loading = loadingState[0];
  var setLoading = loadingState[1];

  var errorState = useState('');
  var error = errorState[0];
  var setError = errorState[1];

  useEffect(function() {
    API.get('/users')
      .then(function(res) {
        if (Array.isArray(res.data)) {
          setUsers(res.data);
        } else {
          setUsers([]);
        }
        setLoading(false);
      })
      .catch(function(err) {
        setError(err.response ? err.response.data.msg : err.message);
        setLoading(false);
      });
  }, []);

  var filtered = users.filter(function(u) {
    if (!search.trim()) return true;
    var s = search.toLowerCase();
    if (u.name && u.name.toLowerCase().indexOf(s) !== -1) return true;
    if (Array.isArray(u.skillsOffered)) {
      for (var i = 0; i < u.skillsOffered.length; i++) {
        if (u.skillsOffered[i] && u.skillsOffered[i].toLowerCase().indexOf(s) !== -1) return true;
      }
    }
    if (Array.isArray(u.skillsWanted)) {
      for (var j = 0; j < u.skillsWanted.length; j++) {
        if (u.skillsWanted[j] && u.skillsWanted[j].toLowerCase().indexOf(s) !== -1) return true;
      }
    }
    return false;
  });

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fc', padding: '2rem', fontFamily: 'sans-serif' }}>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ color: '#0f172a', fontSize: '1.7rem', fontWeight: 800, margin: '0 0 0.3rem' }}>Browse Members</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>{users.length} people ready to swap skills</p>
      </div>

      <div style={{ maxWidth: '460px', marginBottom: '2rem' }}>
        <input
          value={search}
          onChange={function(e) { setSearch(e.target.value); }}
          placeholder="Search by name or skill..."
          style={{ width: '100%', background: '#ffffff', border: '1px solid #e2e8f0', color: '#0f172a', borderRadius: '12px', padding: '0.8rem 1rem', fontSize: '0.95rem', outline: 'none', boxSizing: 'border-box', fontFamily: 'sans-serif' }}
        />
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ color: '#94a3b8' }}>Loading members...</p>
        </div>
      )}

      {!loading && error && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ color: '#ef4444' }}>Error: {error}</p>
          <button onClick={function() { window.location.reload(); }} style={{ marginTop: '1rem', background: '#0f172a', color: 'white', border: 'none', padding: '0.6rem 1.2rem', borderRadius: '8px', cursor: 'pointer', fontFamily: 'sans-serif' }}>Retry</button>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <p style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🔭</p>
          <p style={{ color: '#94a3b8' }}>No other users yet. Register another account!</p>
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {filtered.map(function(u) {
            return <UserCard key={u.id} user={u} />;
          })}
        </div>
      )}

      {!loading && !error && users.length > 0 && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <p style={{ color: '#94a3b8' }}>No results for "{search}"</p>
        </div>
      )}

    </div>
  );
}