"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { UserProfile } from "@/types";

interface AppState {
  user: UserProfile | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setUser: (user: UserProfile) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;

  joinedGroups: string[];
  joinGroup: (productId: string) => void;
  leaveGroup: (productId: string) => void;

  notifications: number;
  markNotificationsRead: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [accessToken, setTokenState] = useState<string | null>(null);
  const [joinedGroups, setJoinedGroups] = useState<string[]>([]);
  const [notifications, setNotifications] = useState(3);

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("accessToken");
      const storedGroups = localStorage.getItem("joinedGroups");
      if (storedUser) setUserState(JSON.parse(storedUser));
      if (storedToken) setTokenState(storedToken);
      if (storedGroups) setJoinedGroups(JSON.parse(storedGroups));
    } catch {
      // ignore
    }
  }, []);

  const setUser = useCallback((u: UserProfile) => {
    setUserState(u);
    localStorage.setItem("user", JSON.stringify(u));
  }, []);

  const setAccessToken = useCallback((token: string) => {
    setTokenState(token);
    localStorage.setItem("accessToken", token);
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    setTokenState(null);
    setJoinedGroups([]);
    localStorage.removeItem("user");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("joinedGroups");
  }, []);

  const joinGroup = useCallback((productId: string) => {
    setJoinedGroups((prev) => {
      const next = prev.includes(productId) ? prev : [...prev, productId];
      localStorage.setItem("joinedGroups", JSON.stringify(next));
      return next;
    });
  }, []);

  const leaveGroup = useCallback((productId: string) => {
    setJoinedGroups((prev) => {
      const next = prev.filter((id) => id !== productId);
      localStorage.setItem("joinedGroups", JSON.stringify(next));
      return next;
    });
  }, []);

  const markNotificationsRead = useCallback(() => setNotifications(0), []);

  return (
    <AppContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!accessToken,
        setUser,
        setAccessToken,
        logout,
        joinedGroups,
        joinGroup,
        leaveGroup,
        notifications,
        markNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
