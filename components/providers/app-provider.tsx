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
  const [currentUser, setCurrentUser] = React.useState<UserProfile | null>(null);
  const [isReady, setIsReady] = React.useState(false);
  const [offline, setOffline] = React.useState(false);
  const { toast } = useToast();

  const isPosArea = pathname?.startsWith('/kasir') || 
                    pathname?.startsWith('/store') || 
                    pathname?.startsWith('/manager') ||
                    pathname?.startsWith('/produk') ||
                    pathname?.startsWith('/inventaris') ||
                    pathname?.startsWith('/suppliers') ||
                    pathname?.startsWith('/audit');
                    
  const SESSION_STORAGE_KEY = isPosArea ? "tokoku-pos-session" : "tokoku-admin-session";

  // Using a separate effect for mounting vs key changes to avoid races
  React.useEffect(() => {
    setIsReady(false);
    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);

    if (rawSession) {
      try {
        const parsed = JSON.parse(rawSession) as UserProfile;
        setCurrentUser(parsed);
      } catch {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
        setCurrentUser(null);
      }
    } else {
      setCurrentUser(null);
    }

    setIsReady(true);
  }, [SESSION_STORAGE_KEY]);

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

        setCurrentUser(userProfile);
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
    [router, toast, SESSION_STORAGE_KEY]
  );

  const logout = React.useCallback(() => {
    setCurrentUser(null);
    setOffline(false);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    router.push("/");
    toast({
      title: "Sesi berakhir",
      description: "Anda telah keluar dari aplikasi."
    });
  }, [router, toast, SESSION_STORAGE_KEY]);

  return (
    <AppContext.Provider
      value={{
        currentUser,
        activeRole: currentUser?.role ?? null,
        isReady,
        offline,
        toggleOffline,
        login,
        logout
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
