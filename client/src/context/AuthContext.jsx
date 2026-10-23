import { createContext, useContext, useEffect, useState } from 'react';
import { subscribeToAuthChanges } from '../services/firebase';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null); // the Mongo user document
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges(async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const { data } = await api.get('/users/me');
          setProfile(data.user);
        } catch {
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const refreshProfile = async () => {
    if (!firebaseUser) return;
    const { data } = await api.get('/users/me');
    setProfile(data.user);
  };

  return (
    <AuthContext.Provider value={{ firebaseUser, profile, loading, refreshProfile, isAuthenticated: !!firebaseUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
