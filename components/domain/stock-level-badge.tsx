import { Badge } from "@/components/ui/badge";
import { type InventoryLevel } from "@/lib/types";

export function StockLevelBadge({ level }: { level: InventoryLevel }) {
  if (level === "aman") {
    return <Badge variant="success">Aman</Badge>;
  }

  if (level === "menipis") {
    return <Badge variant="warning">Menipis</Badge>;
  }

  return <Badge variant="danger" className="animate-pulse-critical">Kritis</Badge>;
}
