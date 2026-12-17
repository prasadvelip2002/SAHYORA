import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "../types";
import {
  changePasswordApi,
  clearSessionScopedStorage,
  completeGoogleAuth,
  getCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
  signInWithGoogle,
  updateProfile as apiUpdateProfile,
} from "../lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    email: string;
    password: string;
    fullName: string;
    phoneNumber?: string;
    role?: "Customer" | "OrgMember";
    preferredLanguage?: "en" | "kn";
    otpCode?: string;
  }) => Promise<User>;
  loginWithGoogle: (preferredLanguage?: "en" | "kn") => Promise<User>;
  completeGoogleLogin: (jwtToken: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUserProfile: (data: {
    fullName: string;
    phoneNumber?: string;
    preferredLanguage: "en" | "kn";
    avatarUrl?: string;
    gender?: string;
    languagesSpoken?: string;
    city?: string;
  }) => Promise<User>;
  changeUserPassword: (data: { currentPassword?: string; newPassword: string }) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const existingToken = await getStoredToken();
        if (existingToken && active) {
          setToken(existingToken);
          try {
            const userData = await getCurrentUser();
            if (active) setUser(userData);
          } catch {
            await setStoredToken(null);
            if (active) {
              setToken(null);
              setUser(null);
            }
          }
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await loginUser(email, password);
      setUser(res.user);
      setToken(res.token);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: {
    email: string;
    password: string;
    fullName: string;
    phoneNumber?: string;
    role?: "Customer" | "OrgMember";
    preferredLanguage?: "en" | "kn";
    otpCode?: string;
  }): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await registerUser(data);
      setUser(res.user);
      setToken(res.token);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async (preferredLanguage: "en" | "kn" = "en"): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await signInWithGoogle(preferredLanguage);
      setUser(res.user);
      setToken(res.token);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const completeGoogleLogin = async (jwtToken: string): Promise<User> => {
    setIsLoading(true);
    try {
      const res = await completeGoogleAuth(jwtToken);
      setUser(res.user);
      setToken(res.token);
      return res.user;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await setStoredToken(null);
      await AsyncStorage.removeItem("sahyora_current_user");
      await clearSessionScopedStorage();
    } finally {
      setToken(null);
      setUser(null);
    }
  };

  const refreshUser = async () => {
    if (!token) return;
    try {
      const userData = await getCurrentUser();
      setUser(userData);
    } catch {
      // Ignore
    }
  };

  const updateUserProfile = async (data: {
    fullName: string;
    phoneNumber?: string;
    preferredLanguage: "en" | "kn";
    avatarUrl?: string;
    gender?: string;
    languagesSpoken?: string;
    city?: string;
  }) => {
    const updated = await apiUpdateProfile(data);
    setUser(updated);
    return updated;
  };

  const changeUserPassword = async (data: { currentPassword?: string; newPassword: string }) => {
    const res = await changePasswordApi(data);
    setUser(res.user);
    setToken(res.token);
    return res.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        loginWithGoogle,
        completeGoogleLogin,
        logout,
        refreshUser,
        updateUserProfile,
        changeUserPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
