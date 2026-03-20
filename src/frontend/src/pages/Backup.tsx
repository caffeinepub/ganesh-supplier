import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useActor } from "@/hooks/useActor";
import { useQueryClient } from "@tanstack/react-query";
import {
  DatabaseBackup,
  Download,
  HardDriveDownload,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

function downloadJson(content: string, filename: string) {
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function bigIntReplacer(_key: string, value: unknown) {
  if (typeof value === "bigint") return Number(value);
  return value;
}

// Safely convert optional invoiceId back to SDK optional format: bigint | undefined
// Handles both old backup format ([] or [number]) and new format (number or absent)
function toOptionalId(v: unknown): bigint | undefined {
  if (v == null) return undefined;
  if (Array.isArray(v)) {
    if (v.length === 0) return undefined;
    return BigInt(v[0] as number);
  }
  return BigInt(v as number);
}

export default function Backup() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingData, setPendingData] = useState<null | {
    customers: unknown[];
    products: unknown[];
    prices: unknown[];
    invoices: unknown[];
    payments: unknown[];
  }>(null);

  const handleDownloadBackup = async () => {
    if (!actor) {
      toast.error("Not connected");
      return;
    }
    setIsDownloading(true);
    try {
      const [customers, products, prices, invoices, payments] =
        await Promise.all([
          actor.listCustomers(),
          actor.listProducts(),
          actor.listPrices(),
          actor.listInvoices(),
          actor.listAllPayments(),
        ]);

      const backup = {
        version: 2,
        exportedAt: new Date().toISOString(),
        customers,
        products,
        prices,
        invoices,
        payments,
      };

      const dateStr = new Date().toISOString().slice(0, 10);
      downloadJson(
        JSON.stringify(backup, bigIntReplacer, 2),
        `ganesh-backup-${dateStr}.json`,
      );
      toast.success("Backup downloaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to download backup");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string);
        // Allow missing prices (older backups may not have it)
        if (
          !json.customers ||
          !json.products ||
          !json.invoices ||
          !json.payments
        ) {
          toast.error("Invalid backup file format");
          return;
        }
        setPendingData({
          customers: json.customers,
          products: json.products,
          prices: json.prices ?? [],
          invoices: json.invoices,
          payments: json.payments,
        });
        setConfirmOpen(true);
      } catch {
        toast.error("Could not parse backup file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleConfirmRestore = async () => {
    if (!pendingData || !actor) return;
    setIsRestoring(true);
    setConfirmOpen(false);
    try {
      const toBigInt = (v: unknown): bigint => BigInt(v as number);

      const customers = (pendingData.customers as any[]).map((c) => ({
        ...c,
        id: toBigInt(c.id),
      }));
      const products = (pendingData.products as any[]).map((p) => ({
        ...p,
        id: toBigInt(p.id),
      }));
      const prices = (pendingData.prices as any[]).map((p) => ({
        ...p,
        id: toBigInt(p.id),
        productId: toBigInt(p.productId),
      }));
      const invoices = (pendingData.invoices as any[]).map((inv) => ({
        ...inv,
        id: toBigInt(inv.id),
        customerId: toBigInt(inv.customerId),
        items: inv.items.map((item: any) => ({
          ...item,
          productId: toBigInt(item.productId),
        })),
      }));
      // invoiceId is optional: undefined or bigint (new format), or [] or [number] (old backup format)
      const payments = (pendingData.payments as any[]).map((p) => ({
        ...p,
        id: toBigInt(p.id),
        customerId: toBigInt(p.customerId),
        invoiceId: toOptionalId(p.invoiceId),
      }));

      const allIds: bigint[] = [
        ...customers.map((c: any) => c.id as bigint),
        ...products.map((p: any) => p.id as bigint),
        ...prices.map((p: any) => p.id as bigint),
        ...invoices.map((i: any) => i.id as bigint),
        ...payments.map((p: any) => p.id as bigint),
      ];
      const maxId =
        allIds.length > 0 ? allIds.reduce((a, b) => (a > b ? a : b), 0n) : 0n;
      const nextId = maxId + 1n;

      await actor.replaceAllData(
        customers,
        products,
        prices,
        invoices,
        payments,
        nextId,
      );

      await queryClient.invalidateQueries();
      toast.success("Data restored successfully! Reloading…");
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      console.error("Restore error:", err);
      toast.error(
        `Restore failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    } finally {
      setIsRestoring(false);
      setPendingData(null);
    }
  };

  return (
    <div className="p-6 space-y-6" data-ocid="backup.page">
      <div>
        <h1 className="text-2xl font-bold">Backup &amp; Restore</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Protect your business data against accidental loss
        </p>
      </div>

      {/* Backup Section */}
      <div className="bg-card rounded-xl border border-border shadow-sm p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            <HardDriveDownload size={20} className="text-primary" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold">Download Backup</h2>
            <p className="text-muted-foreground text-sm mt-1">
              Download all your business data — customers, products, pricing,
              invoices, and payments — as a JSON file. Store it safely to
              protect against data loss during redeployments.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 pt-1">
          <div className="bg-muted/40 rounded-lg px-4 py-3 text-sm">
            <span className="font-medium">Includes:</span>
            <span className="text-muted-foreground">
              {" "}
              Customers · Products · Pricing · Invoices · Payments
            </span>
          </div>
        </div>

        <Button
          onClick={handleDownloadBackup}
          disabled={isDownloading || !actor}
          className="gap-2"
          data-ocid="backup.download_button"
        >
          {isDownloading ? (
            <>
              <Download size={16} className="animate-bounce" />
              Preparing backup…
            </>
          ) : (
            <>
              <Download size={16} />
              Download Backup
            </>
          )}
        </Button>
      </div>

      {/* Restore Section */}
      <div
        className="bg-card rounded-xl border border-destructive/40 shadow-sm p-6 space-y-4"
        style={{ backgroundColor: "oklch(0.98 0.01 20)" }}
      >
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center flex-shrink-0">
            <ShieldAlert size={20} className="text-destructive" />
          </div>
          <div className="flex-1">
            <h2 className="text-base font-semibold text-destructive">
              Restore from Backup
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Upload a previously downloaded backup JSON file to restore all
              data.{" "}
              <strong className="text-foreground">
                This will permanently replace ALL existing data.
              </strong>{" "}
              Make sure you have downloaded a current backup before proceeding.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3 text-sm text-destructive">
          <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
          <span>
            Warning: This action is irreversible. All current data will be
            replaced by the backup file contents.
          </span>
        </div>

        <Button
          variant="destructive"
          onClick={() => fileInputRef.current?.click()}
          disabled={isRestoring || !actor}
          className="gap-2"
          data-ocid="backup.upload_button"
        >
          {isRestoring ? (
            <>
              <DatabaseBackup size={16} className="animate-spin" />
              Restoring…
            </>
          ) : (
            <>
              <Upload size={16} />
              Choose Backup File
            </>
          )}
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={handleFileChange}
          data-ocid="backup.dropzone"
        />
      </div>

      {/* Confirm Restore Dialog */}
      <Dialog
        open={confirmOpen}
        onOpenChange={(v) => {
          if (!v) {
            setConfirmOpen(false);
            setPendingData(null);
          }
        }}
      >
        <DialogContent data-ocid="backup.dialog">
          <DialogHeader>
            <DialogTitle className="text-destructive">
              Confirm Restore
            </DialogTitle>
            <DialogDescription>
              Are you absolutely sure you want to restore from this backup? All
              current data (customers, products, invoices, payments, pricing)
              will be permanently replaced. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3 text-sm text-destructive my-2">
            <ShieldAlert size={16} className="flex-shrink-0 mt-0.5" />
            <span>Download a current backup first if you haven't already.</span>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmOpen(false);
                setPendingData(null);
              }}
              data-ocid="backup.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmRestore}
              data-ocid="backup.confirm_button"
            >
              Yes, Restore Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
