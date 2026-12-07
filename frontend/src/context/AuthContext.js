import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api.js';
import { addRegisteredCustomer, getRegisteredCustomers } from '../services/customerStore.js';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('ips_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (_) {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('ips_token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleLogoutEvent = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener('ips-auth-logout', handleLogoutEvent);
    return () => window.removeEventListener('ips-auth-logout', handleLogoutEvent);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (password || '').trim();

    if (!cleanEmail || !cleanPassword) {
      setLoading(false);
      return {
        success: false,
        message: 'Please provide both email and password.'
      };
    }

    // 1. Attempt Live Backend API Authentication
    try {
      const response = await api.post('/auth/login', {
        email: cleanEmail,
        password: cleanPassword
      });

      if (response.data && response.data.success) {
        const userData = response.data.user;
        const authToken = response.data.token;
        setUser(userData);
        setToken(authToken);
        localStorage.setItem('ips_user', JSON.stringify(userData));
        localStorage.setItem('ips_token', authToken);

        // Clear local failed attempts
        try {
          const attemptsMap = JSON.parse(localStorage.getItem('shop_failed_attempts') || '{}');
          delete attemptsMap[cleanEmail];
          localStorage.setItem('shop_failed_attempts', JSON.stringify(attemptsMap));
        } catch (_) {}

        setLoading(false);
        return { success: true, user: userData };
      }
    } catch (apiError) {
      if (apiError.response && apiError.response.data) {
        setLoading(false);
        return {
          success: false,
          code: apiError.response.data.code,
          isLocked: apiError.response.data.isLocked || apiError.response.status === 423,
          attempts: apiError.response.data.attempts,
          attemptsRemaining: apiError.response.data.attemptsRemaining,
          message: apiError.response.data.message || 'Login failed.'
        };
      }
    }

    // 2. Resilient Client-Side Lockout Security Enforcement (for offline or standalone Vercel preview)
    try {
      const attemptsMap = JSON.parse(localStorage.getItem('shop_failed_attempts') || '{}');
      const record = attemptsMap[cleanEmail] || { count: 0, isLocked: false };

      if (record.isLocked || record.count >= 6) {
        setLoading(false);
        return {
          success: false,
          code: 'ACCOUNT_LOCKED',
          isLocked: true,
          attempts: record.count,
          attemptsRemaining: 0,
          message: 'Security Alert: This account is blocked due to 6 invalid login attempts. Please contact store administration to unblock.'
        };
      }

      const customPasswords = JSON.parse(localStorage.getItem('shop_custom_passwords') || '{}');
      const isAdminUser = cleanEmail === 'admin@shop.com' || cleanEmail === 'admin';
      const isValidPass = customPasswords[cleanEmail]
        ? cleanPassword === customPasswords[cleanEmail]
        : isAdminUser
          ? (cleanPassword === 'admin123' || cleanPassword === 'admin')
          : (cleanPassword === 'password123' || cleanPassword === 'customer123');

      if (isValidPass) {
        delete attemptsMap[cleanEmail];
        localStorage.setItem('shop_failed_attempts', JSON.stringify(attemptsMap));

        const authUser = isAdminUser
          ? {
              id: 1,
              fullName: 'Store Administrator',
              email: 'admin@shop.com',
              phoneNumber: '+968 23 234567',
              roles: ['ADMIN']
            }
          : {
              id: 2,
              fullName: cleanEmail.includes('@') ? cleanEmail.split('@')[0].toUpperCase() : 'Customer',
              email: cleanEmail,
              phoneNumber: '+968 91 234567',
              roles: ['CUSTOMER']
            };

        const mockToken = 'shop-token-' + Date.now();
        setUser(authUser);
        setToken(mockToken);
        localStorage.setItem('ips_user', JSON.stringify(authUser));
        localStorage.setItem('ips_token', mockToken);
        setLoading(false);
        return { success: true, user: authUser };
      } else {
        record.count = (record.count || 0) + 1;
        if (record.count >= 6) {
          record.isLocked = true;
          attemptsMap[cleanEmail] = record;
          localStorage.setItem('shop_failed_attempts', JSON.stringify(attemptsMap));
          setLoading(false);
          return {
            success: false,
            code: 'ACCOUNT_LOCKED',
            isLocked: true,
            attempts: record.count,
            attemptsRemaining: 0,
            message: 'Security Alert: Account has been blocked after 6 invalid login attempts. Please contact store administration.'
          };
        } else {
          attemptsMap[cleanEmail] = record;
          localStorage.setItem('shop_failed_attempts', JSON.stringify(attemptsMap));
          const remaining = 6 - record.count;
          setLoading(false);
          return {
            success: false,
            code: 'INVALID_CREDENTIALS',
            isLocked: false,
            attempts: record.count,
            attemptsRemaining: remaining,
            message: `Invalid password. Attempt ${record.count} of 6. Account will be blocked after 6 invalid attempts.`
          };
        }
      }
    } catch (localErr) {
      setLoading(false);
      return { success: false, message: 'An unexpected error occurred during authentication.' };
    }
  };

  const register = async (formData) => {
    setLoading(true);
    const cleanEmail = (formData.email || '').trim().toLowerCase();
    
    // Attempt Backend Register
    try {
      const response = await api.post('/auth/register', {
        fullName: formData.fullName,
        email: cleanEmail,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        confirmPassword: formData.confirmPassword || formData.password
      });

      if (response.data && response.data.success) {
        const newUser = response.data.user;
        const authToken = response.data.token;
        setUser(newUser);
        setToken(authToken);
        localStorage.setItem('ips_user', JSON.stringify(newUser));
        localStorage.setItem('ips_token', authToken);

        // Add to customer accounts directory
        addRegisteredCustomer({
          id: newUser.id,
          name: newUser.fullName,
          email: newUser.email,
          phone: newUser.phoneNumber,
          status: 'Active'
        });

        setLoading(false);
        return { success: true, user: newUser };
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setLoading(false);
        return { success: false, message: err.response.data.message || 'Registration failed.' };
      }
    }

    // Fallback registration
    const newUser = {
      id: Date.now(),
      fullName: formData.fullName || 'Customer',
      email: cleanEmail,
      phoneNumber: formData.phoneNumber || '+968 90 000000',
      roles: ['CUSTOMER']
    };
    const mockToken = 'mock-user-token-' + Date.now();
    setUser(newUser);
    setToken(mockToken);
    localStorage.setItem('ips_user', JSON.stringify(newUser));
    localStorage.setItem('ips_token', mockToken);

    // Add to customer accounts directory
    addRegisteredCustomer({
      id: newUser.id,
      name: newUser.fullName,
      email: newUser.email,
      phone: newUser.phoneNumber,
      status: 'Active'
    });

    setLoading(false);
    return { success: true, user: newUser };
  };

  const loginWithGoogle = async (googleAccount = null) => {
    setLoading(true);
    try {
      let payload = null;

      if (googleAccount && googleAccount.email) {
        payload = {
          email: googleAccount.email,
          name: googleAccount.name || googleAccount.email.split('@')[0],
          photoUrl: googleAccount.photoUrl || null,
          googleId: googleAccount.googleId || ('google_' + Date.now())
        };
      } else {
        try {
          const { signInWithGoogle } = await import('../services/firebaseConfig.js');
          const googleRes = await signInWithGoogle();
          payload = {
            email: googleRes.user.email,
            name: googleRes.user.name,
            photoUrl: googleRes.user.photoUrl,
            googleId: googleRes.user.uid
          };
        } catch (fbErr) {
          console.warn('Google OAuth note:', fbErr.message);
          setLoading(false);
          return {
            success: false,
            notConfigured: fbErr.code === 'GOOGLE_OAUTH_NOT_CONFIGURED',
            needsPrompt: true,
            message: fbErr.message || 'Google Popup unavailable on this device.'
          };
        }
      }

      // Try Backend Authentication
      try {
        const response = await api.post('/auth/google', payload);
        if (response.data && response.data.success) {
          const authUser = response.data.user;
          const authToken = response.data.token;
          setUser(authUser);
          setToken(authToken);
          localStorage.setItem('ips_user', JSON.stringify(authUser));
          localStorage.setItem('ips_token', authToken);

          addRegisteredCustomer({
            id: authUser.id,
            name: authUser.fullName,
            email: authUser.email,
            phone: authUser.phoneNumber,
            status: 'Active'
          });

          setLoading(false);
          return { success: true, user: authUser };
        }
      } catch (apiErr) {
        console.warn('Backend Google Auth note, using direct session:', apiErr.message);
      }

      // Resilient local user session if backend is in fallback mode
      const authUser = {
        id: Date.now(),
        fullName: payload.name,
        email: payload.email,
        phoneNumber: '+968 91 234567',
        photoUrl: payload.photoUrl,
        roles: ['CUSTOMER'],
        authProvider: 'google'
      };
      const authToken = 'google-token-' + Date.now();
      setUser(authUser);
      setToken(authToken);
      localStorage.setItem('ips_user', JSON.stringify(authUser));
      localStorage.setItem('ips_token', authToken);

      addRegisteredCustomer({
        id: authUser.id,
        name: authUser.fullName,
        email: authUser.email,
        phone: authUser.phoneNumber,
        status: 'Active'
      });

      setLoading(false);
      return { success: true, user: authUser };
    } catch (err) {
      setLoading(false);
      if (err.code === 'auth/popup-closed-by-user' || err.message?.includes('closed-by-user')) {
        return { success: false, message: 'Google Sign-In popup was closed.' };
      }
      return { success: false, message: err.message || 'Google Sign-In failed.' };
    }
  };

  const loginWithGoogleCredential = async (credential) => {
    setLoading(true);
    try {
      let decoded = null;
      try {
        const base64Url = credential.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        decoded = JSON.parse(jsonPayload);
      } catch (e) {
        console.warn('Google JWT parse note:', e);
      }

      const email = decoded?.email || 'google_user@gmail.com';
      const name = decoded?.name || decoded?.given_name || email.split('@')[0];
      const photoUrl = decoded?.picture || null;
      const googleId = decoded?.sub || ('google_' + Date.now());

      const payload = { email, name, photoUrl, googleId };

      try {
        const response = await api.post('/auth/google', payload);
        if (response.data && response.data.success) {
          const authUser = response.data.user;
          const authToken = response.data.token;
          setUser(authUser);
          setToken(authToken);
          localStorage.setItem('ips_user', JSON.stringify(authUser));
          localStorage.setItem('ips_token', authToken);

          addRegisteredCustomer({
            id: authUser.id,
            name: authUser.fullName,
            email: authUser.email,
            phone: authUser.phoneNumber,
            status: 'Active'
          });

          setLoading(false);
          return { success: true, user: authUser };
        }
      } catch (apiErr) {
        console.warn('Backend Google Auth note, using direct session:', apiErr.message);
      }

      const authUser = {
        id: Date.now(),
        fullName: name,
        email: email,
        phoneNumber: '+968 91 234567',
        photoUrl: photoUrl,
        roles: ['CUSTOMER'],
        authProvider: 'google'
      };
      const authToken = 'google-token-' + Date.now();
      setUser(authUser);
      setToken(authToken);
      localStorage.setItem('ips_user', JSON.stringify(authUser));
      localStorage.setItem('ips_token', authToken);

      addRegisteredCustomer({
        id: authUser.id,
        name: authUser.fullName,
        email: authUser.email,
        phone: authUser.phoneNumber,
        status: 'Active'
      });

      setLoading(false);
      return { success: true, user: authUser };
    } catch (err) {
      setLoading(false);
      return { success: false, message: err.message || 'Google verification failed.' };
    }
  };

  const requestPasswordReset = async (emailInput) => {
    const cleanEmail = (emailInput || '').trim().toLowerCase();
    if (!cleanEmail) {
      return { success: false, message: 'Please enter your exact registered email address.' };
    }

    try {
      const response = await api.post('/auth/forgot-password', { email: cleanEmail });
      if (response.data && response.data.success) {
        return {
          success: true,
          message: response.data.message,
          devCode: response.data.devCode
        };
      }
    } catch (apiError) {
      if (apiError.response && apiError.response.data) {
        return {
          success: false,
          message: apiError.response.data.message || 'No account found with this email address.'
        };
      }
    }

    // Resilient fallback for standalone / Vercel preview mode
    const customers = getRegisteredCustomers();
    const exists =
      cleanEmail === 'admin@shop.com' ||
      customers.some((c) => (c.email || '').trim().toLowerCase() === cleanEmail);

    if (!exists) {
      return {
        success: false,
        message: 'No account found with this email address. Please enter your exact registered email.'
      };
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    try {
      const resets = JSON.parse(localStorage.getItem('shop_password_resets') || '{}');
      resets[cleanEmail] = { code, expiresAt: Date.now() + 15 * 60 * 1000 };
      localStorage.setItem('shop_password_resets', JSON.stringify(resets));
    } catch (_) {}

    return {
      success: true,
      message: `Password reset code sent to ${cleanEmail}.`,
      devCode: code
    };
  };

  const confirmPasswordReset = async (emailInput, codeInput, newPasswordInput) => {
    const cleanEmail = (emailInput || '').trim().toLowerCase();
    const cleanCode = (codeInput || '').trim();
    const cleanPassword = (newPasswordInput || '').trim();

    if (!cleanEmail || !cleanCode || !cleanPassword) {
      return { success: false, message: 'Email, verification code, and new password are required.' };
    }
    if (cleanPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters.' };
    }

    try {
      const response = await api.post('/auth/reset-password', {
        email: cleanEmail,
        code: cleanCode,
        newPassword: cleanPassword
      });
      if (response.data && response.data.success) {
        try {
          const attemptsMap = JSON.parse(localStorage.getItem('shop_failed_attempts') || '{}');
          delete attemptsMap[cleanEmail];
          localStorage.setItem('shop_failed_attempts', JSON.stringify(attemptsMap));
        } catch (_) {}
        return { success: true, message: response.data.message };
      }
    } catch (apiError) {
      if (apiError.response && apiError.response.data) {
        return {
          success: false,
          message: apiError.response.data.message || 'Invalid or expired verification code.'
        };
      }
    }

    // Resilient fallback for standalone / Vercel preview mode
    try {
      const resets = JSON.parse(localStorage.getItem('shop_password_resets') || '{}');
      const record = resets[cleanEmail];
      if (!record || record.code !== cleanCode || Date.now() > record.expiresAt) {
        return { success: false, message: 'Invalid or expired verification code.' };
      }

      const customPasswords = JSON.parse(localStorage.getItem('shop_custom_passwords') || '{}');
      customPasswords[cleanEmail] = cleanPassword;
      localStorage.setItem('shop_custom_passwords', JSON.stringify(customPasswords));

      delete resets[cleanEmail];
      localStorage.setItem('shop_password_resets', JSON.stringify(resets));

      const attemptsMap = JSON.parse(localStorage.getItem('shop_failed_attempts') || '{}');
      delete attemptsMap[cleanEmail];
      localStorage.setItem('shop_failed_attempts', JSON.stringify(attemptsMap));

      return {
        success: true,
        message: 'Password has been reset successfully. You can now sign in with your new password.'
      };
    } catch (_) {
      return { success: false, message: 'Could not reset password.' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ips_user');
    localStorage.removeItem('ips_token');
  };

  const isAuthenticated = !!user;
  const isAdmin = user && Array.isArray(user.roles) && user.roles.includes('ADMIN');

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        loginWithGoogle,
        loginWithGoogleCredential,
        requestPasswordReset,
        confirmPasswordReset,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
