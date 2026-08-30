import { useEffect, useState } from 'react';
import API from '../api/axios';

export default function Profile() {
  const [form, setForm]               = useState({ name: '', bio: '', skillsOffered: '', skillsWanted: '' });
  const [saved, setSaved]             = useState(false);
  const [loading, setLoading]         = useState(false);
  const [avgRating, setAvgRating]     = useState(0);
  const [totalRatings, setTotalRatings] = useState(0);

  useEffect(() => {
    API.get('/users/me').then(r => {
      const u = r.data;
      setForm({
        name: u.name,
        bio: u.bio || '',
        skillsOffered: u.skillsOffered?.join(', ') || '',
        skillsWanted:  u.skillsWanted?.join(', ')  || '',
      });
      setAvgRating(u.avgRating || 0);
      setTotalRatings(u.totalRatings || 0);
    });
  }, []);

  const save = async () => {
    setLoading(true);
    await API.put('/users/me', {
      name: form.name, bio: form.bio,
      skillsOffered: form.skillsOffered.split(',').map(s => s.trim()).filter(Boolean),
      skillsWanted:  form.skillsWanted.split(',').map(s => s.trim()).filter(Boolean),
    });
    setSaved(true); setLoading(false);
    setTimeout(() => setSaved(false), 2500);
  };

  const inputStyle = {
    width: '100%', background: '#f8f9fc',
    border: '1px solid #e2e8f0', color: '#0f172a',
    borderRadius: '10px', padding: '0.85rem 1rem',
    fontSize: '0.95rem', outline: 'none',
    boxSizing: 'border-box', marginBottom: '1.25rem',
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fc', padding: '2rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '560px' }}>
        <h2 style={{ color: '#0f172a', fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.5rem', letterSpacing: '-0.4px' }}>
          Edit Profile
        </h2>

        {/* Rating Card */}
        <div style={{
          background: '#fffbeb', border: '1px solid #fde68a',
          borderRadius: '14px', padding: '1.25rem', marginBottom: '1.5rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <p style={{ color: '#92400e', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
              Your Rating
            </p>
            <div style={{ display: 'flex', gap: '3px' }}>
              {[1,2,3,4,5].map(s => (
                <span key={s} style={{ fontSize: '20px', color: s <= Math.round(avgRating) ? '#f59e0b' : '#fde68a', lineHeight: 1 }}>★</span>
              ))}
            </div>
            <p style={{ color: '#a16207', fontSize: '0.75rem', margin: '6px 0 0' }}>
              {totalRatings > 0 ? `${totalRatings} rating${totalRatings > 1 ? 's' : ''}` : 'No ratings yet'}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#d97706', fontSize: '2.2rem', fontWeight: 800, margin: 0, lineHeight: 1 }}>
              {avgRating > 0 ? avgRating.toFixed(1) : '—'}
            </p>
            <p style={{ color: '#a16207', fontSize: '0.75rem', margin: '4px 0 0' }}>out of 5</p>
          </div>
        </div>

        {/* Form */}
        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
          {[
            { key: 'name',          label: 'Display Name',          placeholder: 'Your full name',           hint: false },
            { key: 'bio',           label: 'Bio',                    placeholder: 'Tell others about yourself...', hint: false },
            { key: 'skillsOffered', label: 'Skills I Can Offer',     placeholder: 'React, Python, Guitar...',  hint: true },
            { key: 'skillsWanted',  label: 'Skills I Want to Learn', placeholder: 'Photography, Spanish...',   hint: true },
          ].map(f => (
            <div key={f.key}>
              <label style={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                {f.label}
                {f.hint && <span style={{ color: '#cbd5e1', fontWeight: 400, textTransform: 'none', letterSpacing: 0, marginLeft: '6px', fontSize: '0.75rem' }}>comma separated</span>}
              </label>
              <input style={inputStyle} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} />
            </div>
          ))}

          <button onClick={save} disabled={loading} style={{
            width: '100%', background: '#0f172a', color: 'white',
            border: 'none', padding: '0.9rem', borderRadius: '12px',
            fontSize: '1rem', fontWeight: 700, cursor: 'pointer',
            opacity: loading ? 0.7 : 1,
          }}>{loading ? 'Saving...' : 'Save Changes'}</button>

          {saved && (
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '0.75rem', textAlign: 'center', color: '#15803d', fontWeight: 600, marginTop: '1rem' }}>
              ✓ Profile saved!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}