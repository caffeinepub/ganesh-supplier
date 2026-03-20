import type { InvoiceItem } from "@/backend";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateInvoice,
  useCustomers,
  useInvoices,
  useProducts,
  useUpdateInvoiceStatus,
} from "@/hooks/useQueries";
import { printPDF } from "@/utils/printPDF";
import { FileText, Plus, Printer, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const today = () => new Date().toISOString().split("T")[0];
let lineKeyCounter = 0;
const newLine = () => ({
  key: ++lineKeyCounter,
  productId: "",
  productName: "",
  quantity: "",
  unitPrice: "",
});

type LineItem = {
  key: number;
  productId: string;
  productName: string;
  quantity: string;
  unitPrice: string;
};

export default function Invoices() {
  const { data: invoices = [], isLoading } = useInvoices();
  const { data: customers = [] } = useCustomers();
  const { data: products = [] } = useProducts();
  const createMut = useCreateInvoice();
  const updateStatusMut = useUpdateInvoiceStatus();

  const [open, setOpen] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [date, setDate] = useState(today());
  const [lines, setLines] = useState<LineItem[]>([newLine()]);

  const addLine = () => setLines((p) => [...p, newLine()]);
  const removeLine = (key: number) =>
    setLines((p) => p.filter((l) => l.key !== key));
  const updateLine = (
    key: number,
    field: keyof Omit<LineItem, "key">,
    val: string,
  ) => {
    setLines((p) =>
      p.map((l) => {
        if (l.key !== key) return l;
        const updated = { ...l, [field]: val };
        if (field === "productId") {
          const prod = products.find((pr) => pr.id.toString() === val);
          updated.productName = prod?.name ?? "";
        }
        return updated;
      }),
    );
  };

  const lineTotal = (l: LineItem) => {
    const q = Number.parseFloat(l.quantity);
    const u = Number.parseFloat(l.unitPrice);
    return Number.isNaN(q) || Number.isNaN(u) ? 0 : q * u;
  };

  const grandTotal = lines.reduce((s, l) => s + lineTotal(l), 0);

  const handleCreate = async () => {
    if (!customerId) {
      toast.error("Select a customer");
      return;
    }
    const valid = lines.filter(
      (l) =>
        l.productId &&
        Number.parseFloat(l.quantity) > 0 &&
        Number.parseFloat(l.unitPrice) > 0,
    );
    if (valid.length === 0) {
      toast.error("Add at least one valid line item");
      return;
    }
    const items: InvoiceItem[] = valid.map((l) => ({
      productId: BigInt(l.productId),
      productName: l.productName,
      quantity: Number.parseFloat(l.quantity),
      unitPrice: Number.parseFloat(l.unitPrice),
      amount: lineTotal(l),
    }));
    try {
      await createMut.mutateAsync({
        customerId: BigInt(customerId),
        date,
        items,
      });
      toast.success("Invoice created");
      setOpen(false);
      setCustomerId("");
      setDate(today());
      setLines([newLine()]);
    } catch {
      toast.error("Failed to create invoice");
    }
  };

  const markPaid = async (id: bigint) => {
    try {
      await updateStatusMut.mutateAsync({ id, status: "paid" });
      toast.success("Invoice marked as paid");
    } catch {
      toast.error("Update failed");
    }
  };

  const getCustomerName = (id: bigint) =>
    customers.find((c) => c.id === id)?.name ?? `#${id}`;
  const statusColor = (s: string) => {
    if (s === "paid") return "bg-success/15 text-success border-success/30";
    if (s === "partial") return "bg-warning/15 text-warning border-warning/30";
    return "bg-orange-50 text-orange-600 border-orange-200";
  };

  const handlePrintInvoice = (inv: (typeof invoices)[0]) => {
    const customerName = getCustomerName(inv.customerId);
    const total = inv.items.reduce((s, i) => s + i.amount, 0);
    const statusClass =
      inv.status === "paid"
        ? "status-paid"
        : inv.status === "partial"
          ? "status-partial"
          : "status-pending";
    const rowsHtml = inv.items
      .map(
        (item, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${item.productName}</td>
        <td class="right">${item.quantity}</td>
        <td class="right">&#8377;${item.unitPrice.toFixed(2)}</td>
        <td class="right">&#8377;${item.amount.toFixed(2)}</td>
      </tr>`,
      )
      .join("");

    const html = `
      <div class="header">
        <div class="brand">
          <h1>Ganesh Supplier</h1>
          <p>Vegetable Supply Business</p>
        </div>
        <div class="doc-title">
          <h2>Invoice</h2>
          <p>Invoice # ${inv.id.toString()}</p>
          <p>Date: ${inv.date}</p>
        </div>
      </div>
      <div class="meta-section">
        <div class="meta-block">
          <p><strong>Bill To:</strong></p>
          <p>${customerName}</p>
        </div>
        <div class="meta-block" style="text-align:right">
          <p>Status: <span class="status-badge ${statusClass}">${inv.status || "pending"}</span></p>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Product</th>
            <th class="right">Qty</th>
            <th class="right">Unit Price</th>
            <th class="right">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr class="total-row">
            <td colspan="4" class="right"><strong>Grand Total</strong></td>
            <td class="right"><strong>&#8377;${total.toFixed(2)}</strong></td>
          </tr>
        </tbody>
      </table>
      <div class="footer">
        <p>Thank you for your business!</p>
        <p style="margin-top:6px">Ganesh Supplier &mdash; Vegetable Supply</p>
      </div>`;
    printPDF(html, `Invoice #${inv.id.toString()}`);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Invoices</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Create and manage invoices
          </p>
        </div>
        <Button
          onClick={() => setOpen(true)}
          data-ocid="invoices.add_button"
          className="gap-2"
        >
          <Plus size={16} /> New Invoice
        </Button>
      </div>

      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3" data-ocid="invoices.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <div className="p-16 text-center" data-ocid="invoices.empty_state">
            <FileText
              size={40}
              className="mx-auto text-muted-foreground/40 mb-3"
            />
            <p className="text-muted-foreground">No invoices yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Invoice #
                </th>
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
                  Status
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {[...invoices]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((inv, idx) => (
                  <tr
                    key={inv.id.toString()}
                    className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                    data-ocid={`invoices.item.${idx + 1}`}
                  >
                    <td className="px-5 py-3 font-medium">
                      #{inv.id.toString()}
                    </td>
                    <td className="px-5 py-3">
                      {getCustomerName(inv.customerId)}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {inv.date}
                    </td>
                    <td className="px-5 py-3 font-semibold">
                      ₹{inv.items.reduce((s, i) => s + i.amount, 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusColor(inv.status)}`}
                      >
                        {inv.status || "pending"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handlePrintInvoice(inv)}
                          className="gap-1.5"
                          data-ocid={`invoices.print.${idx + 1}`}
                        >
                          <Printer size={13} />
                          Print / PDF
                        </Button>
                        {inv.status !== "paid" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markPaid(inv.id)}
                            disabled={updateStatusMut.isPending}
                            data-ocid={`invoices.mark_paid.${idx + 1}`}
                          >
                            Mark Paid
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Invoice Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl" data-ocid="invoices.dialog">
          <DialogHeader>
            <DialogTitle>New Invoice</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Customer *</Label>
                <Select value={customerId} onValueChange={setCustomerId}>
                  <SelectTrigger data-ocid="invoices.customer.select">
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
                <Label>Date *</Label>
                <Input
                  type="date"
                  data-ocid="invoices.date.input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Line Items</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={addLine}
                  data-ocid="invoices.add_line.button"
                >
                  <Plus size={14} className="mr-1" /> Add Row
                </Button>
              </div>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/30 border-b">
                      <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">
                        Product
                      </th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">
                        Qty
                      </th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">
                        Unit Price
                      </th>
                      <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">
                        Amount
                      </th>
                      <th className="px-3 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line, i) => (
                      <tr
                        key={line.key}
                        className="border-b last:border-0"
                        data-ocid={`invoices.line.item.${i + 1}`}
                      >
                        <td className="px-2 py-2">
                          <Select
                            value={line.productId}
                            onValueChange={(v) =>
                              updateLine(line.key, "productId", v)
                            }
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue placeholder="Product" />
                            </SelectTrigger>
                            <SelectContent>
                              {products.map((p) => (
                                <SelectItem
                                  key={p.id.toString()}
                                  value={p.id.toString()}
                                >
                                  {p.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="px-2 py-2">
                          <Input
                            className="h-8 text-xs w-20"
                            type="number"
                            value={line.quantity}
                            onChange={(e) =>
                              updateLine(line.key, "quantity", e.target.value)
                            }
                            placeholder="0"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <Input
                            className="h-8 text-xs w-24"
                            type="number"
                            value={line.unitPrice}
                            onChange={(e) =>
                              updateLine(line.key, "unitPrice", e.target.value)
                            }
                            placeholder="0.00"
                          />
                        </td>
                        <td className="px-3 py-2 font-medium text-xs">
                          ₹{lineTotal(line).toFixed(2)}
                        </td>
                        <td className="px-2 py-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 text-muted-foreground"
                            onClick={() => removeLine(line.key)}
                          >
                            <Trash2 size={12} />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end px-2">
                <span className="text-sm font-semibold">
                  Grand Total: ₹{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="invoices.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={createMut.isPending}
              data-ocid="invoices.submit_button"
            >
              {createMut.isPending ? "Creating..." : "Create Invoice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
