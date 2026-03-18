import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  useInvoices,
  usePayments,
  useRecordPayment,
} from "@/hooks/useQueries";
import { CreditCard, PlusCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const today = () => new Date().toISOString().split("T")[0];

export default function Payments() {
  const { data: payments = [], isLoading } = usePayments();
  const { data: customers = [] } = useCustomers();
  const { data: invoices = [] } = useInvoices();
  const recordMut = useRecordPayment();

  const [form, setForm] = useState({
    customerId: "",
    invoiceId: "",
    amount: "",
    date: today(),
    note: "",
  });

  const customerInvoices = form.customerId
    ? invoices.filter(
        (inv) =>
          inv.customerId.toString() === form.customerId &&
          inv.status !== "paid",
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
        invoiceId: form.invoiceId ? BigInt(form.invoiceId) : null,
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
              <Select
                value={form.customerId}
                onValueChange={(v) =>
                  setForm((p) => ({ ...p, customerId: v, invoiceId: "" }))
                }
              >
                <SelectTrigger data-ocid="payments.customer.select">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id.toString()} value={c.id.toString()}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
                <Label>Amount (₹) *</Label>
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
                      ₹{p.amount.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {p.invoiceId != null ? `#${p.invoiceId.toString()}` : "—"}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground max-w-[200px] truncate">
                      {p.note || "—"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
