import type { InvoiceItem } from "@/backend";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateInvoice,
  useCustomers,
  useDeleteInvoice,
  useInvoices,
  useProducts,
  useUpdateInvoiceStatus,
} from "@/hooks/useQueries";
import type { ProductWithPrice } from "@/hooks/useQueries";
import { amountInWords } from "@/utils/amountInWords";
import { loadCompanySettings } from "@/utils/companySettings";
import { printPDF } from "@/utils/printPDF";
import {
  ChevronDown,
  FileText,
  MessageCircle,
  Plus,
  PlusCircle,
  Printer,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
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

// Searchable customer combobox component
function CustomerCombobox({
  customers,
  value,
  onChange,
}: {
  customers: { id: bigint; name: string }[];
  value: string;
  onChange: (customerId: string) => void;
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

  const handleInputFocus = () => {
    setSearch("");
    setIsOpen(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setIsOpen(true);
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      data-ocid="invoices.customer.select"
    >
      <div className="relative">
        <input
          type="text"
          value={isOpen ? search : (selectedCustomer?.name ?? "")}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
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
                className={`w-full text-left px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground ${
                  c.id.toString() === value ? "bg-accent/50 font-medium" : ""
                }`}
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

// Searchable product combobox component
function ProductCombobox({
  products,
  value,
  onChange,
  lineKey,
  openKey,
  onOpenChange,
}: {
  products: ProductWithPrice[];
  value: string;
  onChange: (productId: string, productName: string, price: string) => void;
  lineKey: number;
  openKey: number | null;
  onOpenChange: (key: number | null) => void;
}) {
  const isOpen = openKey === lineKey;
  const selectedProduct = products.find((p) => p.id.toString() === value);
  const [search, setSearch] = useState(selectedProduct?.name ?? "");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setSearch(selectedProduct?.name ?? "");
    }
  }, [isOpen, selectedProduct?.name]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onOpenChange(null);
        setSearch(selectedProduct?.name ?? "");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onOpenChange, selectedProduct?.name]);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const handleSelect = (p: ProductWithPrice) => {
    onChange(p.id.toString(), p.name, p.price.toString());
    setSearch(p.name);
    onOpenChange(null);
  };

  const handleInputFocus = () => {
    setSearch("");
    onOpenChange(lineKey);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    onOpenChange(lineKey);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          type="text"
          value={isOpen ? search : (selectedProduct?.name ?? "")}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder="Search product..."
          className="h-8 w-full rounded-md border border-input bg-background px-2 pr-7 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <ChevronDown
          size={12}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
      </div>
      {isOpen && (
        <div
          className="absolute top-full left-0 z-50 mt-1 w-full min-w-[200px] rounded-md border bg-white shadow-lg"
          style={{ maxHeight: "220px", overflowY: "auto" }}
        >
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-xs text-muted-foreground">
              No products found
            </div>
          ) : (
            filtered.map((p) => (
              <button
                key={p.id.toString()}
                type="button"
                className={`w-full text-left px-3 py-2 text-xs hover:bg-muted/60 flex items-center justify-between gap-2 ${
                  p.id.toString() === value ? "bg-primary/10 font-semibold" : ""
                }`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(p);
                }}
              >
                <span>{p.name}</span>
                <span className="text-muted-foreground shrink-0">
                  &#8377;{p.price.toFixed(2)} / {p.unit}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function Invoices() {
  const { data: invoices = [], isLoading } = useInvoices();
  const { data: customers = [] } = useCustomers();
  const { data: products = [] } = useProducts();
  const createMut = useCreateInvoice();
  const updateStatusMut = useUpdateInvoiceStatus();
  const deleteInvoiceMut = useDeleteInvoice();

  const [showForm, setShowForm] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [date, setDate] = useState(today());
  const [lines, setLines] = useState<LineItem[]>([newLine()]);
  const [openLineKey, setOpenLineKey] = useState<number | null>(null);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    id: bigint;
    num: string;
  } | null>(null);

  const resetForm = () => {
    setCustomerId("");
    setDate(today());
    setLines([newLine()]);
    setOpenLineKey(null);
  };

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
        return { ...l, [field]: val };
      }),
    );
  };

  const handleProductSelect = (
    key: number,
    productId: string,
    productName: string,
    price: string,
  ) => {
    setLines((p) =>
      p.map((l) => {
        if (l.key !== key) return l;
        return { ...l, productId, productName, unitPrice: price };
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
      setShowForm(false);
      resetForm();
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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteInvoiceMut.mutateAsync(deleteTarget.id);
      toast.success(`Invoice #${deleteTarget.num} deleted`);
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete invoice");
    }
  };

  const getCustomer = (id: bigint) => customers.find((c) => c.id === id);
  const getCustomerName = (id: bigint) => getCustomer(id)?.name ?? `#${id}`;
  const getCustomerPhone = (id: bigint) => getCustomer(id)?.phone ?? "";

  const statusColor = (s: string) => {
    if (s === "paid") return "bg-success/15 text-success border-success/30";
    if (s === "partial") return "bg-warning/15 text-warning border-warning/30";
    return "bg-orange-50 text-orange-600 border-orange-200";
  };

  const handlePrintInvoice = (inv: (typeof invoices)[0]) => {
    const s = loadCompanySettings();
    const cust = getCustomer(inv.customerId);
    const customerName = cust?.name ?? `#${inv.customerId}`;
    const total = inv.items.reduce((sum, i) => sum + i.amount, 0);
    const totalWords = amountInWords(total);
    const statusClass =
      inv.status === "paid"
        ? "status-paid"
        : inv.status === "partial"
          ? "status-partial"
          : "status-pending";

    const rowsHtml = inv.items
      .map((item, i) => {
        const unit = products.find((p) => p.id === item.productId)?.unit ?? "";
        return `
      <tr>
        <td>${i + 1}</td>
        <td>${item.productName}</td>
        <td class="right">${item.quantity}${unit ? ` ${unit}` : ""}</td>
        <td class="right">&#8377;${item.unitPrice.toFixed(2)}</td>
        <td class="right">&#8377;${item.amount.toFixed(2)}</td>
      </tr>`;
      })
      .join("");

    const gstLine = s.gstNo
      ? `<p style="margin:2px 0;font-size:12px">GST No: <strong>${s.gstNo}</strong></p>`
      : "";

    const hasBanking =
      s.bankName || s.bankAccountNo || s.bankIfscCode || s.upiCode;
    const bankingHtml = hasBanking
      ? `
        <div style="margin-top:18px;">
          <h3 style="margin:0 0 8px 0;font-size:13px;font-weight:700;color:#1a5c2a;border-bottom:1px solid #c8e6c9;padding-bottom:4px;">Payment Details</h3>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;">
            <div style="flex:1;">
              ${s.bankName ? `<p style="margin:3px 0;font-size:12px;"><strong>Bank:</strong> ${s.bankName}</p>` : ""}
              ${s.bankAccountNo ? `<p style="margin:3px 0;font-size:12px;"><strong>Account No:</strong> ${s.bankAccountNo}</p>` : ""}
              ${s.bankIfscCode ? `<p style="margin:3px 0;font-size:12px;"><strong>IFSC:</strong> ${s.bankIfscCode}</p>` : ""}
              ${s.upiCode ? `<p style="margin:3px 0;font-size:12px;"><strong>UPI ID:</strong> ${s.upiCode}</p>` : ""}
            </div>
            ${s.qrCodeDataUrl ? `<div style="text-align:center;"><img src="${s.qrCodeDataUrl}" style="width:110px;height:110px;object-fit:contain;border:1px solid #ddd;border-radius:6px;background:#fff;padding:4px;" alt="QR Code" /><p style="font-size:10px;color:#666;margin:3px 0 0;">Scan to Pay</p></div>` : ""}
          </div>
        </div>`
      : "";

    const html = `
      <div class="header">
        <div class="brand">
          <h1>${s.companyName || "Ganesh Supplier"}</h1>
          ${s.companyAddress ? `<p>${s.companyAddress.replace(/\n/g, "<br/>")}</p>` : ""}
          ${s.contactNo || s.whatsappNo ? `<p>Contact: ${s.contactNo}${s.whatsappNo ? ` | WhatsApp: ${s.whatsappNo}` : ""}</p>` : ""}
          ${gstLine}
        </div>
        <div class="doc-title">
          <h2>Invoice</h2>
          <p>Invoice # ${inv.id.toString()}</p>
          <p>Date: ${inv.date}</p>
        </div>
      </div>
      <div class="meta-section">
        <div class="meta-block">
          <p style="font-weight:700;font-size:13px;margin-bottom:6px;color:#2d6a4f;">Bill To (Customer Profile)</p>
          <p><strong>Name:</strong> ${customerName}</p>
          ${cust?.phone ? `<p><strong>Phone:</strong> ${cust.phone}</p>` : ""}
          ${cust?.address ? `<p><strong>Address:</strong> ${cust.address.replace(/\n/g, ", ")}</p>` : ""}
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
            <th class="right">Qty / Unit</th>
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
          <tr>
            <td colspan="5" style="font-style:italic;font-size:11px;color:#555;padding:6px 8px;">
              ${totalWords}
            </td>
          </tr>
        </tbody>
      </table>

      <hr style="border:none;border-top:1px solid #ddd;margin:16px 0;" />

      ${bankingHtml}

      <hr style="border:none;border-top:1px solid #ddd;margin:16px 0;" />

      <div style="display:flex;justify-content:flex-end;margin-top:8px;">
        <div style="text-align:center;border:1px solid #bbb;border-radius:6px;padding:40px 48px 12px;min-width:180px;">
          <p style="font-size:12px;color:#444;font-weight:600;margin:0;">Authorized Signature</p>
          <p style="font-size:11px;color:#666;margin:4px 0 0;">${s.companyName || "Ganesh Supplier"}</p>
        </div>
      </div>

      <div class="footer">
        <strong>${s.companyName || "Ganesh Supplier"}</strong>
        ${s.companyAddress ? ` &mdash; ${s.companyAddress.replace(/\n/g, ", ")}` : ""}
        ${s.contactNo ? ` &mdash; ${s.contactNo}` : ""}
      </div>`;

    printPDF(html, `Invoice #${inv.id.toString()}`);
  };

  const handleWhatsApp = (inv: (typeof invoices)[0]) => {
    const phone = getCustomerPhone(inv.customerId);
    if (!phone) return;
    let clean = phone.replace(/\D/g, "");
    if (clean.startsWith("0")) clean = `91${clean.slice(1)}`;
    if (clean.length === 10) clean = `91${clean}`;
    const s = loadCompanySettings();
    const companyName = s.companyName || "Ganesh Supplier";
    const cust = getCustomer(inv.customerId);
    const total = inv.items.reduce((sum, i) => sum + i.amount, 0);
    // Trigger PDF download first
    handlePrintInvoice(inv);
    // Then open WhatsApp
    setTimeout(() => {
      const message = `Dear ${cust?.name || "Customer"},\n\nPlease find your invoice from ${companyName}.\n\nInvoice #: ${inv.id.toString()}\nDate: ${inv.date}\nAmount: \u20B9${total.toFixed(2)}\nStatus: ${inv.status || "pending"}\n\nThe invoice PDF has been downloaded. Please save and review it.\n\nThank you!`;
      window.open(
        `https://wa.me/${clean}?text=${encodeURIComponent(message)}`,
        "_blank",
      );
    }, 800);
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
          onClick={() => {
            setShowForm((prev) => !prev);
            if (!showForm) resetForm();
          }}
          data-ocid="invoices.add_button"
          className="gap-2"
        >
          <Plus size={16} /> New Invoice
        </Button>
      </div>

      {/* Inline New Invoice Form */}
      {showForm && (
        <Card data-ocid="invoices.dialog">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <PlusCircle size={16} className="text-primary" />
              New Invoice
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Customer *</Label>
                <CustomerCombobox
                  customers={customers}
                  value={customerId}
                  onChange={setCustomerId}
                />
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
              <div className="overflow-x-auto">
                <div className="border rounded-lg overflow-visible">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-muted/30 border-b">
                        <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">
                          Product
                        </th>
                        <th className="text-left px-3 py-2 text-xs font-semibold text-muted-foreground">
                          Qty / Unit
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
                      {lines.map((line, i) => {
                        const selectedUnit =
                          products.find(
                            (p) => p.id.toString() === line.productId,
                          )?.unit ?? "";
                        return (
                          <tr
                            key={line.key}
                            className="border-b last:border-0"
                            data-ocid={`invoices.line.item.${i + 1}`}
                          >
                            <td
                              className="px-2 py-2"
                              style={{ minWidth: "180px" }}
                            >
                              <ProductCombobox
                                products={products}
                                value={line.productId}
                                onChange={(pid, pname, price) =>
                                  handleProductSelect(
                                    line.key,
                                    pid,
                                    pname,
                                    price,
                                  )
                                }
                                lineKey={line.key}
                                openKey={openLineKey}
                                onOpenChange={setOpenLineKey}
                              />
                            </td>
                            <td className="px-2 py-2">
                              <div className="flex items-center gap-1">
                                <Input
                                  className="h-8 text-xs w-20"
                                  type="number"
                                  value={line.quantity}
                                  onChange={(e) =>
                                    updateLine(
                                      line.key,
                                      "quantity",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="0"
                                />
                                {selectedUnit && (
                                  <span className="text-xs text-muted-foreground font-medium whitespace-nowrap">
                                    {selectedUnit}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-2 py-2">
                              <Input
                                className="h-8 text-xs w-24"
                                type="number"
                                value={line.unitPrice}
                                onChange={(e) =>
                                  updateLine(
                                    line.key,
                                    "unitPrice",
                                    e.target.value,
                                  )
                                }
                                placeholder="0.00"
                              />
                            </td>
                            <td className="px-3 py-2 font-medium text-xs">
                              &#8377;{lineTotal(line).toFixed(2)}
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
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="flex justify-end px-2">
                <span className="text-sm font-semibold">
                  Grand Total: &#8377;{grandTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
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
            </div>
          </CardContent>
        </Card>
      )}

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
          <div className="overflow-x-auto">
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
                  .map((inv, idx) => {
                    const phone = getCustomerPhone(inv.customerId);
                    return (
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
                          &#8377;
                          {inv.items
                            .reduce((s, i) => s + i.amount, 0)
                            .toFixed(2)}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusColor(inv.status)}`}
                          >
                            {inv.status || "pending"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex items-center justify-end gap-2 flex-wrap">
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
                            {phone && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleWhatsApp(inv)}
                                className="gap-1.5 text-green-600 border-green-200 hover:bg-green-50"
                                data-ocid={`invoices.whatsapp.${idx + 1}`}
                              >
                                <MessageCircle size={13} />
                                WhatsApp
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setDeleteTarget({
                                  id: inv.id,
                                  num: inv.id.toString(),
                                })
                              }
                              className="gap-1.5 text-destructive border-destructive/30 hover:bg-destructive/10"
                              data-ocid={`invoices.delete_button.${idx + 1}`}
                            >
                              <Trash2 size={13} />
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Invoice Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <DialogContent data-ocid="invoices.delete.dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 size={18} />
              Delete Invoice #{deleteTarget?.num}
            </DialogTitle>
          </DialogHeader>
          <div className="py-2 space-y-2">
            <p className="text-sm text-foreground">
              Are you sure you want to delete{" "}
              <strong>Invoice #{deleteTarget?.num}</strong>? This action cannot
              be undone.
            </p>
            <p className="text-xs text-muted-foreground bg-destructive/8 border border-destructive/20 rounded-lg px-3 py-2">
              ⚠️ The invoice record will be permanently removed from the system.
            </p>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="invoices.delete.cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleteInvoiceMut.isPending}
              data-ocid="invoices.delete.confirm_button"
            >
              {deleteInvoiceMut.isPending
                ? "Deleting..."
                : "Yes, Delete Invoice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
