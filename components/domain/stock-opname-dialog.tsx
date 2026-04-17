"use client";

import * as React from "react";
import { 
  ClipboardCheck, 
  AlertTriangle, 
  Loader2,
  PackageCheck
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

interface StockOpnameDialogProps {
  product: any;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  userId?: string;
}

export function StockOpnameDialog({ 
  product, 
  isOpen, 
  onClose, 
  onSuccess,
  userId 
}: StockOpnameDialogProps) {
  const { toast } = useToast();
  const [physicalCount, setPhysicalCount] = React.useState<string>("");
  const [reason, setReason] = React.useState("Quick Opname (Kasir)");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setPhysicalCount("");
      setReason("Quick Opname (Kasir)");
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || physicalCount === "") return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/stock/adjust', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          userId: userId,
          newQuantity: parseInt(physicalCount),
          reason: reason,
          type: 'adjustment'
        })
      });

      if (res.ok) {
        toast({ 
          title: "Stok berhasil disesuaikan", 
          description: `Produk ${product.name} kini memiliki stok fisik ${physicalCount}.` 
        });
        onSuccess();
        onClose();
      } else {
        throw new Error("Failed to adjust stock");
      }
    } catch (e) {
      toast({ 
        title: "Gagal menyesuaikan stok", 
        variant: "destructive" 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentStock = product?.current_stock || 0;
  const targetCount = parseInt(physicalCount) || 0;
  const diff = targetCount - currentStock;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md rounded-3xl p-0 overflow-hidden">
        <div className="bg-slate-900 p-8 text-white relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <ClipboardCheck className="text-sky-400" /> Stock Opname
          </DialogTitle>
          <DialogDescription className="text-slate-400 mt-1">
            Sesuaikan stok fisik untuk <strong>{product?.name}</strong>.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase">Stok Sistem</p>
              <h4 className="text-lg font-black text-slate-900">{currentStock}</h4>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold text-slate-500 uppercase">SKU</p>
              <p className="text-sm font-mono">{product?.sku}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Jumlah Fisik di Rak</label>
              <Input 
                type="number" 
                required 
                className="h-14 text-2xl font-black bg-sky-50 border-sky-200 focus:ring-sky-500 rounded-2xl text-center" 
                placeholder="0"
                value={physicalCount}
                onChange={e => setPhysicalCount(e.target.value)}
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Catatan (Opsional)</label>
              <Input 
                className="h-10 text-sm bg-slate-50 border-slate-200 rounded-xl" 
                placeholder="Alasan penyesuaian..."
                value={reason}
                onChange={e => setReason(e.target.value)}
              />
            </div>
          </div>

          {physicalCount !== "" && (
            <div className={`p-4 rounded-2xl border flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
              diff > 0 ? "bg-green-50 border-green-200 text-green-800" : 
              diff < 0 ? "bg-amber-50 border-amber-200 text-amber-800" : 
              "bg-slate-50 border-slate-200 text-slate-700"
            }`}>
              {diff !== 0 ? <AlertTriangle className="h-5 w-5" /> : <PackageCheck className="h-5 w-5" />}
              <div className="text-sm">
                {diff > 0 ? (
                  <p>Akan dicatat sebagai <strong>Surplus (+{diff})</strong>.</p>
                ) : diff < 0 ? (
                  <p>Akan dicatat sebagai <strong>Defisit ({diff})</strong>.</p>
                ) : (
                  <p>Stok sudah sesuai. Tidak ada perubahan.</p>
                )}
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" className="flex-1 rounded-xl" onClick={onClose}>
              Batal
            </Button>
            <Button 
              type="submit" 
              className="flex-[2] h-12 bg-slate-900 rounded-xl font-bold shadow-lg" 
              disabled={isSubmitting || physicalCount === "" || diff === 0}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Update Stok
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
