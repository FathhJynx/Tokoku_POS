"use client";

import * as React from "react";
import { roleOptions } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";

export default function PengaturanPage() {
  const [selectedRole, setSelectedRole] = React.useState(roleOptions[0]?.id ?? "cashier");
  const { toast } = useToast();

  return (
    <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
      <Card className="border-white/70 bg-white/90">
        <CardHeader>
          <CardTitle>Role-based access control</CardTitle>
          <CardDescription>Surface admin untuk mengatur akses per role dan status keamanan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {roleOptions.map((role) => (
            <button
              key={role.id}
              className="w-full rounded-2xl border border-border bg-slate-50 p-4 text-left transition hover:border-primary hover:bg-sky-50"
              onClick={() => {
                setSelectedRole(role.id);
                toast({
                  title: `Role ${role.label} dipilih`,
                  description: "Panel konfigurasi hak akses diperbarui."
                });
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{role.label}</p>
                  <p className="text-sm text-muted-foreground">{role.description}</p>
                </div>
                <Badge variant={selectedRole === role.id ? "default" : "outline"}>{role.id}</Badge>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>
      <Card className="border-white/70 bg-slate-950 text-white">
        <CardHeader>
          <CardTitle>Security posture</CardTitle>
          <CardDescription className="text-slate-400">Representasi UI untuk policy auth, idle timeout, dan approval flow.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Auto logout idle</p>
              <p className="mt-2 text-3xl font-semibold">10 menit</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-400">Manager approval PIN</p>
              <p className="mt-2 text-3xl font-semibold">6 digit</p>
            </div>
          </div>
          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <Input
              placeholder="Cari user atau cabang..."
              className="border-white/10 bg-slate-900 text-white placeholder:text-slate-500"
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  toast({
                    title: "Pencarian user dijalankan",
                    description: "Daftar akun difilter sesuai input administrator."
                  });
                }
              }}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={() =>
                  toast({
                    title: "Form user baru",
                    description: "Panel pembuatan user baru dibuka."
                  })
                }
              >
                Tambah user
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  toast({
                    title: "Atur role",
                    description: `Konfigurasi hak akses untuk role ${selectedRole} dibuka.`
                  })
                }
              >
                Atur role
              </Button>
              <Button
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10 hover:text-white"
                onClick={() =>
                  toast({
                    title: "Kebijakan sesi",
                    description: "Pengaturan timeout, PIN, dan logout idle ditampilkan."
                  })
                }
              >
                Kebijakan sesi
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
