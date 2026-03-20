import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useClearFinancialData } from "@/hooks/useQueries";
import {
  type CompanySettings,
  loadCompanySettings,
  saveCompanySettings,
} from "@/utils/companySettings";
import {
  AlertTriangle,
  Building2,
  CreditCard,
  ImagePlus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

export default function AdminSettings() {
  const [form, setForm] = useState<CompanySettings>(loadCompanySettings);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const clearMut = useClearFinancialData();

  // Danger zone state
  const [dangerOpen, setDangerOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const set = (field: keyof CompanySettings, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      set("qrCodeDataUrl", reader.result as string);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSave = () => {
    saveCompanySettings(form);
    toast.success("Settings saved");
  };

  const handleClearFinancial = async () => {
    try {
      await clearMut.mutateAsync();
      toast.success("All financial records cleared. Dashboard reset to zero.");
      setDangerOpen(false);
      setConfirmText("");
    } catch {
      toast.error("Failed to clear financial data");
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Admin Settings</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Configure your company details used in invoices
        </p>
      </div>

      {/* Company Information */}
      <section
        className="bg-card rounded-xl shadow-card p-6 space-y-5"
        data-ocid="settings.panel"
      >
        <div className="flex items-center gap-2 mb-1">
          <Building2 size={18} className="text-primary" />
          <h2 className="font-semibold text-base">Company Information</h2>
        </div>
        <Separator />

        <div className="space-y-1.5">
          <Label>Company Full Name</Label>
          <Input
            data-ocid="settings.company_name.input"
            value={form.companyName}
            onChange={(e) => set("companyName", e.target.value)}
            placeholder="e.g. Ganesh Supplier"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Company Address</Label>
          <Textarea
            data-ocid="settings.company_address.textarea"
            value={form.companyAddress}
            onChange={(e) => set("companyAddress", e.target.value)}
            placeholder="Full business address"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Contact No.</Label>
            <Input
              data-ocid="settings.contact_no.input"
              value={form.contactNo}
              onChange={(e) => set("contactNo", e.target.value)}
              placeholder="e.g. 9876543210"
            />
          </div>
          <div className="space-y-1.5">
            <Label>WhatsApp No.</Label>
            <Input
              data-ocid="settings.whatsapp_no.input"
              value={form.whatsappNo}
              onChange={(e) => set("whatsappNo", e.target.value)}
              placeholder="e.g. 9876543210"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>
            GST No.{" "}
            <span className="text-muted-foreground text-xs font-normal">
              (optional — shown in invoice only if filled)
            </span>
          </Label>
          <Input
            data-ocid="settings.gst_no.input"
            value={form.gstNo}
            onChange={(e) => set("gstNo", e.target.value)}
            placeholder="Leave blank if not applicable"
          />
        </div>
      </section>

      {/* Banking Details */}
      <section className="bg-card rounded-xl shadow-card p-6 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <CreditCard size={18} className="text-primary" />
          <h2 className="font-semibold text-base">Banking Details</h2>
        </div>
        <Separator />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Bank Name</Label>
            <Input
              data-ocid="settings.bank_name.input"
              value={form.bankName}
              onChange={(e) => set("bankName", e.target.value)}
              placeholder="e.g. State Bank of India"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Bank Account No.</Label>
            <Input
              data-ocid="settings.bank_account_no.input"
              value={form.bankAccountNo}
              onChange={(e) => set("bankAccountNo", e.target.value)}
              placeholder="Account number"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Bank IFSC Code</Label>
            <Input
              data-ocid="settings.bank_ifsc.input"
              value={form.bankIfscCode}
              onChange={(e) =>
                set("bankIfscCode", e.target.value.toUpperCase())
              }
              placeholder="e.g. SBIN0001234"
            />
          </div>
          <div className="space-y-1.5">
            <Label>UPI Payment Code / UPI ID</Label>
            <Input
              data-ocid="settings.upi_code.input"
              value={form.upiCode}
              onChange={(e) => set("upiCode", e.target.value)}
              placeholder="e.g. ganesh@upi or 9876543210@paytm"
            />
          </div>
        </div>
      </section>

      {/* QR Code */}
      <section className="bg-card rounded-xl shadow-card p-6 space-y-5">
        <div className="flex items-center gap-2 mb-1">
          <ImagePlus size={18} className="text-primary" />
          <h2 className="font-semibold text-base">UPI / Payment QR Code</h2>
        </div>
        <Separator />

        {form.qrCodeDataUrl ? (
          <div className="flex items-start gap-4">
            <img
              src={form.qrCodeDataUrl}
              alt="QR Code"
              className="w-40 h-40 object-contain rounded-lg border bg-white p-2"
            />
            <div className="flex flex-col gap-2 mt-2">
              <p className="text-sm text-muted-foreground">QR code uploaded</p>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-destructive hover:text-destructive"
                onClick={() => set("qrCodeDataUrl", "")}
                data-ocid="settings.qr_remove.button"
              >
                <X size={13} /> Remove QR
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => fileInputRef.current?.click()}
                data-ocid="settings.qr_replace.button"
              >
                <ImagePlus size={13} /> Replace
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            data-ocid="settings.qr_upload.button"
            className="w-full border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center gap-3 hover:bg-muted/30 transition-colors cursor-pointer"
          >
            <ImagePlus size={32} className="text-muted-foreground" />
            <div className="text-center">
              <p className="text-sm font-medium">
                Upload UPI / Payment QR Code
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PNG, JPG or WEBP — will appear in invoices
              </p>
            </div>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleQrUpload}
        />
      </section>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          className="gap-2"
          data-ocid="settings.save_button"
        >
          <Save size={16} /> Save Settings
        </Button>
      </div>

      {/* ── Danger Zone ─────────────────────────────────────────────── */}
      <section
        className="rounded-xl border-2 border-destructive/40 bg-destructive/5 p-6 space-y-4"
        data-ocid="settings.danger.panel"
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={20} className="text-destructive" />
          <h2 className="font-bold text-base text-destructive">Danger Zone</h2>
        </div>
        <Separator className="bg-destructive/20" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">
            Reset Financial Records
          </p>
          <p className="text-sm text-muted-foreground">
            This action permanently deletes{" "}
            <strong>all invoices and payments</strong>. Customer profiles,
            products, and company settings will <strong>NOT</strong> be
            affected. The dashboard will reset to zero.
          </p>
        </div>
        <Button
          variant="destructive"
          className="gap-2"
          onClick={() => {
            setConfirmText("");
            setDangerOpen(true);
          }}
          data-ocid="settings.reset_financial.button"
        >
          <Trash2 size={15} /> Reset Financial Records
        </Button>
      </section>

      {/* Reset Financial Confirmation Dialog */}
      <Dialog
        open={dangerOpen}
        onOpenChange={(v) => {
          if (!v) {
            setDangerOpen(false);
            setConfirmText("");
          }
        }}
      >
        <DialogContent data-ocid="settings.reset_financial.dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle size={18} />
              ⚠️ Caution: Reset Financial Records
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div className="rounded-lg bg-destructive/8 border border-destructive/25 p-4 space-y-2 text-sm">
              <p className="font-semibold text-destructive">
                The following data will be permanently deleted:
              </p>
              <ul className="list-disc list-inside space-y-1 text-foreground">
                <li>All invoices and invoice line items</li>
                <li>All payment records</li>
                <li>Dashboard totals reset to ₹0</li>
              </ul>
            </div>

            <div className="rounded-lg bg-muted/60 border border-border p-4 space-y-2 text-sm">
              <p className="font-semibold text-foreground">
                The following data will be kept safe:
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>✅ Customer profiles</li>
                <li>✅ Product list and prices</li>
                <li>✅ Admin company profile &amp; settings</li>
              </ul>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">
                Type{" "}
                <span className="font-mono text-destructive bg-destructive/10 px-1.5 py-0.5 rounded">
                  RESET
                </span>{" "}
                to confirm
              </Label>
              <Input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="Type RESET here..."
                className="font-mono"
                data-ocid="settings.reset_confirm.input"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDangerOpen(false);
                setConfirmText("");
              }}
              data-ocid="settings.reset_financial.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={confirmText !== "RESET" || clearMut.isPending}
              onClick={handleClearFinancial}
              data-ocid="settings.reset_financial.confirm_button"
            >
              {clearMut.isPending
                ? "Deleting..."
                : "Yes, Delete Financial Data"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
