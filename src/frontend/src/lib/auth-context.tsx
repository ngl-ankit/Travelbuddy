import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Generate a unique user ID based on email
const generateUserId = (email: string): string => {
  // Create a simple hash from email for consistent user IDs
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    const char = email.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `user_${Math.abs(hash)}`;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in from localStorage
    const storedUser = localStorage.getItem('travel_buddy_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem('travel_buddy_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    // Generate unique user ID based on email
    const userId = generateUserId(email);
    
    const mockUser: User = {
      id: userId,
      name: 'Travel Enthusiast',
      email: email,
    };
    
    setUser(mockUser);
    localStorage.setItem('travel_buddy_user', JSON.stringify(mockUser));
    
    // Log for debugging - this helps verify your user ID is consistent
    console.log('✅ Logged in with User ID:', userId);
    console.log('📦 Your bookings are safely stored in localStorage');
  };

  const logout = () => {
    // IMPORTANT: Only remove user session, NOT bookings!
    // Your booking data remains safe in 'travel_buddy_bookings'
    console.log('👋 Logging out - Your bookings are still saved!');
    setUser(null);
    localStorage.removeItem('travel_buddy_user');
    // NOTE: We do NOT remove 'travel_buddy_bookings' - they persist!
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};