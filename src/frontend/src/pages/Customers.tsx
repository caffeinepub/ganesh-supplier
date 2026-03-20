import type { Customer } from "@/backend";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import {
  useAddCustomer,
  useCustomers,
  useDeleteCustomer,
  useUpdateCustomer,
} from "@/hooks/useQueries";
import { useQueryClient } from "@tanstack/react-query";
import {
  Download,
  FileDown,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

type CustomerForm = { name: string; phone: string; address: string };

const empty: CustomerForm = { name: "", phone: "", address: "" };

function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Customers() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  const { data: customers = [], isLoading } = useCustomers();
  const addMutation = useAddCustomer();
  const updateMutation = useUpdateCustomer();
  const deleteMutation = useDeleteCustomer();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerForm>(empty);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(empty);
    setDialogOpen(true);
  };
  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({ name: c.name, phone: c.phone, address: c.address });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, ...form });
        toast.success("Customer updated");
      } else {
        await addMutation.mutateAsync(form);
        toast.success("Customer added");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Customer deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleDownloadTemplate = () => {
    const csv = "Name,Phone,Address\nJohn Doe,9876543210,123 Main Street";
    downloadCsv(csv, "customer-template.csv");
    toast.success("Template downloaded");
  };

  const handleDownloadAll = () => {
    if (customers.length === 0) {
      toast.error("No customers to download");
      return;
    }
    const header = "Name,Phone,Address";
    const rows = customers.map(
      (c) =>
        `"${c.name.replace(/"/g, '""')}","${(c.phone || "").replace(/"/g, '""')}","${(c.address || "").replace(/"/g, '""')}"`,
    );
    downloadCsv([header, ...rows].join("\n"), "customers-all.csv");
    toast.success(`Downloaded ${customers.length} customers`);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    if (!actor) {
      toast.error("Not connected");
      return;
    }

    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    const dataLines = lines.slice(1);

    const items: [string, string, string][] = [];
    for (const line of dataLines) {
      const cols = line.split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      const name = cols[0] ?? "";
      const phone = cols[1] ?? "";
      const address = cols[2] ?? "";
      if (name) items.push([name, phone, address]);
    }

    if (items.length === 0) {
      toast.error("No valid rows found in the CSV");
      return;
    }

    setIsUploading(true);
    try {
      await actor.bulkUpsertCustomers(items);
      await queryClient.invalidateQueries({ queryKey: ["customers"] });
      toast.success(`${items.length} customer(s) uploaded successfully`);
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Please check the CSV format.");
    } finally {
      setIsUploading(false);
    }
  };

  const isSaving = addMutation.isPending || updateMutation.isPending;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Customers</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage your customer directory
          </p>
        </div>
        <Button
          onClick={openAdd}
          data-ocid="customers.add_button"
          className="gap-2"
        >
          <Plus size={16} /> Add Customer
        </Button>
      </div>

      {/* Bulk actions toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={handleDownloadTemplate}
          data-ocid="customers.template_download_button"
        >
          <Download size={15} />
          Download Template
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => csvInputRef.current?.click()}
          disabled={isUploading}
          data-ocid="customers.upload_button"
        >
          {isUploading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Upload size={15} />
          )}
          {isUploading ? "Uploading…" : "Upload CSV"}
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={handleDownloadAll}
          data-ocid="customers.download_all_button"
        >
          <FileDown size={15} />
          Download All
        </Button>

        <input
          ref={csvInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleCsvUpload}
        />
      </div>

      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3" data-ocid="customers.loading_state">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="p-16 text-center" data-ocid="customers.empty_state">
            <Users
              size={40}
              className="mx-auto text-muted-foreground/40 mb-3"
            />
            <p className="text-muted-foreground">
              No customers yet. Add your first customer.
            </p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  #
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Name
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Phone
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Address
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c, idx) => (
                <tr
                  key={c.id.toString()}
                  className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                  data-ocid={`customers.item.${idx + 1}`}
                >
                  <td className="px-5 py-3 text-muted-foreground">{idx + 1}</td>
                  <td className="px-5 py-3 font-medium">{c.name}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {c.phone || "—"}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground max-w-[200px] truncate">
                    {c.address || "—"}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(c)}
                        data-ocid={`customers.edit_button.${idx + 1}`}
                      >
                        <Pencil size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(c)}
                        data-ocid={`customers.delete_button.${idx + 1}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="customers.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Customer" : "Add Customer"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input
                data-ocid="customers.name.input"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Customer name"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input
                data-ocid="customers.phone.input"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="Phone number"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Address</Label>
              <Input
                data-ocid="customers.address.input"
                value={form.address}
                onChange={(e) =>
                  setForm((p) => ({ ...p, address: e.target.value }))
                }
                placeholder="Address"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="customers.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              data-ocid="customers.save_button"
            >
              {isSaving ? "Saving..." : editing ? "Update" : "Add Customer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <DialogContent data-ocid="customers.delete_dialog">
          <DialogHeader>
            <DialogTitle>Delete Customer</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.name}</strong>? This cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="customers.delete_cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              data-ocid="customers.delete_confirm_button"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
