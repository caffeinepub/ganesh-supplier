import type { Payment } from "@/backend";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useCustomers,
  useDeletePayment,
  useInvoices,
  usePayments,
  useRecordPayment,
  useUpdatePayment,
} from "@/hooks/useQueries";
import {
  ChevronDown,
  CreditCard,
  Pencil,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function CustomerCombobox({
  customers,
  value,
  onChange,
  ocid,
}: {
  customers: { id: bigint; name: string }[];
  value: string;
  onChange: (customerId: string) => void;
  ocid?: string;
}) {
  const selectedCustomer = customers.find((c) => c.id.toString() === value);
  const [search, setSearch] = useState(selectedCustomer?.name ?? "");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setSearch(selectedCustomer?.name ?? "");
    }
  }, [isOpen, selectedCustomer?.name]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setSearch(selectedCustomer?.name ?? "");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, selectedCustomer?.name]);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleSelect = (c: { id: bigint; name: string }) => {
    onChange(c.id.toString());
    setSearch(c.name);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative" data-ocid={ocid}>
      <div className="relative">
        <input
          type="text"
          value={isOpen ? search : (selectedCustomer?.name ?? "")}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            setSearch("");
            setIsOpen(true);
          }}
          placeholder="Search customer..."
          className="h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring pr-7"
        />
        <ChevronDown
          size={14}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
      </div>
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full max-h-52 overflow-y-auto rounded-md border border-border bg-popover shadow-md">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              No customers found
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id.toString()}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(c);
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground ${value === c.id.toString() ? "bg-accent/50 font-medium" : ""}`}
              >
                {c.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const today = () => new Date().toISOString().split("T")[0];

export default function Payments() {
  const { data: payments = [], isLoading } = usePayments();
  const { data: customers = [] } = useCustomers();
  const { data: invoices = [] } = useInvoices();
  const recordMut = useRecordPayment();
  const updateMut = useUpdatePayment();
  const deleteMut = useDeletePayment();

  const [form, setForm] = useState({
    customerId: "",
    invoiceId: "",
    amount: "",
    date: today(),
    note: "",
  });

  // Edit state
  const [editOpen, setEditOpen] = useState(false);
  const [editPayment, setEditPayment] = useState<Payment | null>(null);
  const [editForm, setEditForm] = useState({
    customerId: "",
    invoiceId: "",
    amount: "",
    date: "",
    note: "",
  });

  // Delete confirm state
  const [deleteConfirmId, setDeleteConfirmId] = useState<bigint | null>(null);

  const customerInvoices = form.customerId
    ? invoices.filter(
        (inv) =>
          inv.customerId.toString() === form.customerId &&
          inv.status !== "paid",
      )
    : [];

  const editCustomerInvoices = editForm.customerId
    ? invoices.filter(
        (inv) => inv.customerId.toString() === editForm.customerId,
      )
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerId) {
      toast.error("Select a customer");
      return;
    }
    const amount = Number.parseFloat(form.amount);
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await recordMut.mutateAsync({
        customerId: BigInt(form.customerId),
        invoiceId:
          form.invoiceId && form.invoiceId !== "none"
            ? BigInt(form.invoiceId)
            : null,
        amount,
        date: form.date,
        note: form.note,
      });
      toast.success("Payment recorded");
      setForm({
        customerId: "",
        invoiceId: "",
        amount: "",
        date: today(),
        note: "",
      });
    } catch {
      toast.error("Failed to record payment");
    }
  };

  const openEdit = (p: Payment) => {
    setEditPayment(p);
    setEditForm({
      customerId: p.customerId.toString(),
      invoiceId: p.invoiceId != null ? p.invoiceId.toString() : "",
      amount: p.amount.toString(),
      date: p.date,
      note: p.note,
    });
    setEditOpen(true);
  };

  const handleEditSave = async () => {
    if (!editPayment) return;
    const amount = Number.parseFloat(editForm.amount);
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    try {
      await updateMut.mutateAsync({
        id: editPayment.id,
        customerId: BigInt(editForm.customerId),
        invoiceId:
          editForm.invoiceId && editForm.invoiceId !== "none"
            ? BigInt(editForm.invoiceId)
            : null,
        amount,
        date: editForm.date,
        note: editForm.note,
      });
      toast.success("Payment updated");
      setEditOpen(false);
      setEditPayment(null);
    } catch {
      toast.error("Failed to update payment");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteMut.mutateAsync(id);
      toast.success("Payment deleted");
      setDeleteConfirmId(null);
    } catch {
      toast.error("Failed to delete payment");
    }
  };

  const getCustomerName = (id: bigint) =>
    customers.find((c) => c.id === id)?.name ?? `#${id}`;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Payments</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Record and track customer payments
        </p>
      </div>

      <Card className="shadow-card border-0 max-w-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle size={16} className="text-primary" />
            <CardTitle className="text-base">Record Payment</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Customer *</Label>
              <CustomerCombobox
                customers={customers}
                value={form.customerId}
                onChange={(v) =>
                  setForm((p) => ({ ...p, customerId: v, invoiceId: "" }))
                }
                ocid="payments.customer.select"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Link to Invoice (Optional)</Label>
              <Select
                value={form.invoiceId}
                onValueChange={(v) => setForm((p) => ({ ...p, invoiceId: v }))}
              >
                <SelectTrigger data-ocid="payments.invoice.select">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {customerInvoices.map((inv) => (
                    <SelectItem
                      key={inv.id.toString()}
                      value={inv.id.toString()}
                    >
                      Invoice #{inv.id.toString()} ({inv.date})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Amount (&#8377;) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  data-ocid="payments.amount.input"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, amount: e.target.value }))
                  }
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input
                  type="date"
                  data-ocid="payments.date.input"
                  value={form.date}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, date: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Note</Label>
              <Textarea
                data-ocid="payments.note.textarea"
                value={form.note}
                onChange={(e) =>
                  setForm((p) => ({ ...p, note: e.target.value }))
                }
                placeholder="Optional note"
                rows={2}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={recordMut.isPending}
              data-ocid="payments.submit_button"
            >
              {recordMut.isPending ? "Recording..." : "Record Payment"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        <div className="px-5 py-3 border-b bg-muted/20 flex items-center gap-2">
          <CreditCard size={14} className="text-primary" />
          <span className="text-sm font-semibold">All Payments</span>
        </div>
        {isLoading ? (
          <div className="p-6 space-y-3" data-ocid="payments.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div
            className="p-12 text-center text-muted-foreground text-sm"
            data-ocid="payments.empty_state"
          >
            No payments recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Customer
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Date
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Amount
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Invoice
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Note
                  </th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {[...payments]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .map((p, idx) => (
                    <tr
                      key={p.id.toString()}
                      className="border-b last:border-0 hover:bg-muted/20"
                      data-ocid={`payments.item.${idx + 1}`}
                    >
                      <td className="px-5 py-3 font-medium">
                        {getCustomerName(p.customerId)}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {p.date}
                      </td>
                      <td className="px-5 py-3 font-semibold text-success">
                        &#8377;{p.amount.toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {p.invoiceId != null
                          ? `#${p.invoiceId.toString()}`
                          : "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground max-w-[160px] truncate">
                        {p.note || "—"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(p)}
                            className="gap-1.5"
                            data-ocid={`payments.edit.${idx + 1}`}
                          >
                            <Pencil size={12} />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteConfirmId(p.id)}
                            className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                            data-ocid={`payments.delete.${idx + 1}`}
                          >
                            <Trash2 size={12} />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Payment Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Customer</Label>
              <CustomerCombobox
                customers={customers}
                value={editForm.customerId}
                onChange={(v) =>
                  setEditForm((p) => ({ ...p, customerId: v, invoiceId: "" }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Link to Invoice (Optional)</Label>
              <Select
                value={editForm.invoiceId || "none"}
                onValueChange={(v) =>
                  setEditForm((p) => ({ ...p, invoiceId: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  {editCustomerInvoices.map((inv) => (
                    <SelectItem
                      key={inv.id.toString()}
                      value={inv.id.toString()}
                    >
                      Invoice #{inv.id.toString()} ({inv.date})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Amount (&#8377;) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={editForm.amount}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, amount: e.target.value }))
                  }
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input
                  type="date"
                  value={editForm.date}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, date: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Note</Label>
              <Textarea
                value={editForm.note}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, note: e.target.value }))
                }
                placeholder="Optional note"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditSave} disabled={updateMut.isPending}>
              {updateMut.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={() => setDeleteConfirmId(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Payment?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            This will permanently remove this payment entry. This action cannot
            be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              disabled={deleteMut.isPending}
            >
              {deleteMut.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
