import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function EditProfile() {
  const { profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/users/me', { name, bio });
      await refreshProfile();
      toast.success('Profile updated');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="text-xl font-display font-bold mb-4">Edit profile</h1>
      <div className="card space-y-3">
        <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="Name" />
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={300} className="input-field resize-none" placeholder="Bio (max 300 characters)" />
        <button onClick={save} disabled={saving} className="btn-primary w-full">{saving ? 'Saving...' : 'Save changes'}</button>
      </div>
    </div>
  );
}
