"use client";

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import { defaultRouteByRole } from "@/lib/access";
import { mockAccounts, mockUsers, roleOptions } from "@/lib/mock-data";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { type UserProfile, type UserRole } from "@/lib/types";

interface AppContextValue {
  currentUser: UserProfile | null;
  activeRole: UserRole | null;
  isReady: boolean;
  offline: boolean;
  toggleOffline: () => void;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateCurrentUser: (updates: Partial<UserProfile>) => void;
}

const AppContext = React.createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AppProviderContent>{children}</AppProviderContent>
    </ToastProvider>
  );
}

function AppProviderContent({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [posUser, setPosUser] = React.useState<UserProfile | null>(null);
  const [adminUser, setAdminUser] = React.useState<UserProfile | null>(null);
  const [isReady, setIsReady] = React.useState(false);
  const [offline, setOffline] = React.useState(false);
  const { toast } = useToast();

  const isPosArea = pathname?.startsWith('/kasir') || 
                    pathname?.startsWith('/store') || 
                    pathname?.startsWith('/manager') ||
                    pathname?.startsWith('/produk') ||
                    pathname?.startsWith('/purchase-orders') ||
                    pathname?.startsWith('/suppliers') ||
                    pathname?.startsWith('/audit') ||
                    pathname?.startsWith('/pengaturan') ||
                    pathname?.startsWith('/stock-opname') ||
                    pathname?.startsWith('/inventaris');
                    
  const SESSION_STORAGE_KEY = isPosArea ? "tokoku-pos-session" : "tokoku-admin-session";

  // Initialize memory from localStorage for BOTH keys on mount
  React.useEffect(() => {
    const rawPos = window.localStorage.getItem("tokoku-pos-session");
    const rawAdmin = window.localStorage.getItem("tokoku-admin-session");

    if (rawPos) {
      try { setPosUser(JSON.parse(rawPos)); } catch { window.localStorage.removeItem("tokoku-pos-session"); }
    }
    if (rawAdmin) {
      try { setAdminUser(JSON.parse(rawAdmin)); } catch { window.localStorage.removeItem("tokoku-admin-session"); }
    }
    
    setIsReady(true);
  }, []);

  const currentUser = isPosArea ? posUser : adminUser;

  const updateCurrentUser = React.useCallback((updates: Partial<UserProfile>) => {
    // Sync logically for both sessions if applicable
    const syncUpdates = (prev: UserProfile | null) => {
      if (!prev) return null;
      // If storeId matches, sync the updates (e.g. logo, branch name)
      if (updates.storeId && prev.storeId === updates.storeId) {
        return { ...prev, ...updates };
      }
      // If id matches (same user), sync user info
      if (prev.id === currentUser?.id) {
         return { ...prev, ...updates };
      }
      return prev;
    };

    setPosUser(prev => {
      const next = syncUpdates(prev);
      if (next) window.localStorage.setItem("tokoku-pos-session", JSON.stringify(next));
      return next;
    });

    setAdminUser(prev => {
      const next = syncUpdates(prev);
      if (next) window.localStorage.setItem("tokoku-admin-session", JSON.stringify(next));
      return next;
    });

  }, [currentUser?.id]);

  // AUTO-SYNC: Fetch latest store data if logo is missing but storeId exists
  React.useEffect(() => {
    if (isReady && currentUser?.storeId && !currentUser.logoUrl) {
      const fetchStoreInfo = async () => {
        try {
          const res = await fetch(`/api/stores/${currentUser.storeId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.logo_url) {
              updateCurrentUser({ logoUrl: data.logo_url, branch: data.name });
            }
          }
        } catch (e) {
          console.error("Session sync failed:", e);
        }
      };
      fetchStoreInfo();
    }
  }, [isReady, currentUser?.storeId, currentUser?.logoUrl, updateCurrentUser]);

  const toggleOffline = React.useCallback(() => {
    const next = !offline;
    setOffline(next);
    toast({
      title: next ? "Mode offline aktif" : "Sinkronisasi dipulihkan",
      description: next
        ? "Transaksi baru akan ditahan di antrean sinkronisasi."
        : "Perubahan lokal mulai dikirim ke server pusat."
    });
  }, [offline, toast]);

  const login = React.useCallback(
    async (username: string, password: string) => {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        
        if (!response.ok) {
           const errData = await response.json();
           toast({
             title: "Login gagal",
             description: errData.error || "Gagal melakukan autentikasi ke server."
           });
           return false;
        }

        const data = await response.json();
        const userProfile = {
          id: data.user.id,
          name: data.user.username,
          role: data.user.role, 
          branch: data.store ? data.store.name : "Belum Ada Toko",
          storeId: data.store ? data.store.id : undefined,
          logoUrl: data.store ? data.store.logo_url : undefined
        } as UserProfile;

        if (isPosArea) {
           setPosUser(userProfile);
        } else {
           setAdminUser(userProfile);
        }

        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(userProfile));
        toast({
          title: "Login berhasil",
          description: `Masuk sebagai ${userProfile.name}.`
        });
        
        // Wait slightly before router.push to ensure state sets
        setTimeout(() => {
          router.push(defaultRouteByRole[userProfile.role]);
        }, 100);
        return true;
      } catch (err) {
         toast({
           title: "Error system",
           description: "Tidak bisa terhubung ke backend."
         });
         return false;
      }
    },
    [router, toast, SESSION_STORAGE_KEY, isPosArea]
  );

  const logout = React.useCallback(() => {
    if (isPosArea) {
      setPosUser(null);
    } else {
      setAdminUser(null);
    }
    setOffline(false);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    router.push("/");
    toast({
      title: "Sesi berakhir",
      description: "Anda telah keluar dari aplikasi."
    });
  }, [router, toast, SESSION_STORAGE_KEY, isPosArea]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        activeRole: currentUser?.role ?? null,
        isReady,
        offline,
        toggleOffline,
        login,
        logout,
        updateCurrentUser
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const context = React.useContext(AppContext);

  if (!context) {
    throw new Error("useAppState must be used within AppProvider");
  }

  return context;
}

export function getActiveUser(role: UserRole) {
  return mockUsers[role];
}

export function getRoleOptions() {
  return roleOptions;
}
