import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCustomers,
  useInvoicesByCustomer,
  usePaymentsByCustomer,
} from "@/hooks/useQueries";
import { loadCompanySettings } from "@/utils/companySettings";
import { printPDF } from "@/utils/printPDF";
import {
  BookOpen,
  CheckCircle,
  Clock,
  MessageCircle,
  Printer,
  TrendingUp,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

const fmt = (n: number) => `\u20B9${n.toFixed(2)}`;
const fmtHtml = (n: number) => `&#8377;${n.toFixed(2)}`;

export default function Statements() {
  const { data: customers = [] } = useCustomers();
  const [selectedId, setSelectedId] = useState<string>("");
  const [searchText, setSearchText] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const comboboxRef = useRef<HTMLDivElement>(null);

  const customerId = selectedId ? BigInt(selectedId) : null;

  const { data: invoices = [], isLoading: invLoading } =
    useInvoicesByCustomer(customerId);
  const { data: payments = [], isLoading: payLoading } =
    usePaymentsByCustomer(customerId);

  const loading = invLoading || payLoading;

  const customer = customers.find((c) => c.id.toString() === selectedId);
  const customerName = customer?.name ?? "";

  const filteredCustomers = useMemo(() => {
    if (!searchText.trim()) return customers;
    return customers.filter((c) =>
      c.name.toLowerCase().includes(searchText.toLowerCase()),
    );
  }, [customers, searchText]);

  const handleSelectCustomer = (c: { id: bigint; name: string }) => {
    setSelectedId(c.id.toString());
    setSearchText(c.name);
    setShowDropdown(false);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchText(e.target.value);
    setShowDropdown(true);
    if (!e.target.value) {
      setSelectedId("");
    }
  };

  const handleBlur = (e: React.FocusEvent) => {
    // Delay so click on dropdown item fires first
    if (!comboboxRef.current?.contains(e.relatedTarget as Node)) {
      setTimeout(() => setShowDropdown(false), 150);
    }
  };

  const summary = useMemo(() => {
    const totalBilled = invoices.reduce(
      (s, inv) => s + inv.items.reduce((a, i) => a + i.amount, 0),
      0,
    );
    const totalPaid = payments.reduce((s, p) => s + p.amount, 0);
    const balance = totalBilled - totalPaid;
    return { totalBilled, totalPaid, balance };
  }, [invoices, payments]);

  const transactions = useMemo(() => {
    type TxItem = {
      date: string;
      type: "invoice" | "payment";
      description: string;
      debit: number;
      credit: number;
      stableKey: string;
    };
    const items: TxItem[] = [
      ...invoices.map((inv) => ({
        date: inv.date,
        type: "invoice" as const,
        description: `Invoice #${inv.id.toString()} (${inv.items.length} items)`,
        debit: inv.items.reduce((s, i) => s + i.amount, 0),
        credit: 0,
        stableKey: `inv-${inv.id.toString()}`,
      })),
      ...payments.map((p) => ({
        date: p.date,
        type: "payment" as const,
        description: `Payment${p.note ? ` \u2014 ${p.note}` : ""}${
          p.invoiceId != null ? ` (Invoice #${p.invoiceId})` : ""
        }`,
        debit: 0,
        credit: p.amount,
        stableKey: `pay-${p.id.toString()}`,
      })),
    ];
    items.sort((a, b) => a.date.localeCompare(b.date));
    let running = 0;
    return items.map((item) => {
      running += item.debit - item.credit;
      return { ...item, balance: running };
    });
  }, [invoices, payments]);

  const buildStatementHtml = () => {
    const s = loadCompanySettings();
    const now = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const gstLine = s.gstNo
      ? `<p style="margin:2px 0;font-size:12px">GST No: <strong>${s.gstNo}</strong></p>`
      : "";

    const txRows = transactions
      .map(
        (tx) => `
      <tr>
        <td>${tx.date}</td>
        <td>${tx.description}</td>
        <td class="right ${tx.debit > 0 ? "debit" : ""}">${tx.debit > 0 ? fmtHtml(tx.debit) : "&mdash;"}</td>
        <td class="right ${tx.credit > 0 ? "credit" : ""}">${tx.credit > 0 ? fmtHtml(tx.credit) : "&mdash;"}</td>
        <td class="right ${tx.balance > 0 ? "balance-due" : "balance-credit"}">${fmtHtml(Math.abs(tx.balance))}${tx.balance < 0 ? " (Cr)" : ""}</td>
      </tr>`,
      )
      .join("");

    return `
      <div class="header">
        <div class="brand">
          <h1>${s.companyName || "Ganesh Supplier"}</h1>
          ${s.companyAddress ? `<p>${s.companyAddress.replace(/\n/g, "<br/>")}</p>` : ""}
          ${s.contactNo || s.whatsappNo ? `<p>Contact: ${s.contactNo}${s.whatsappNo ? ` | WhatsApp: ${s.whatsappNo}` : ""}</p>` : ""}
          ${gstLine}
        </div>
        <div class="doc-title">
          <h2>Customer Statement</h2>
          <p>Generated: ${now}</p>
        </div>
      </div>
      <div class="meta-section">
        <div class="meta-block">
          <p style="font-weight:700;font-size:13px;margin-bottom:6px;color:#2d6a4f;">Customer Profile</p>
          <p><strong>Name:</strong> ${customer?.name || ""}</p>
          ${customer?.phone ? `<p><strong>Phone:</strong> ${customer.phone}</p>` : ""}
          ${customer?.address ? `<p><strong>Address:</strong> ${customer.address.replace(/\n/g, ", ")}</p>` : ""}
        </div>
      </div>

      <table class="summary-table">
        <thead>
          <tr>
            <th>Total Billed</th>
            <th>Total Paid</th>
            <th>Outstanding Balance</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${fmtHtml(summary.totalBilled)}</td>
            <td class="credit">${fmtHtml(summary.totalPaid)}</td>
            <td class="${summary.balance > 0 ? "balance-due" : "balance-credit"}">
              ${fmtHtml(Math.abs(summary.balance))}${summary.balance < 0 ? " (Credit)" : ""}
            </td>
          </tr>
        </tbody>
      </table>

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th class="right">Debit</th>
            <th class="right">Credit</th>
            <th class="right">Balance</th>
          </tr>
        </thead>
        <tbody>
          ${txRows.length > 0 ? txRows : `<tr><td colspan="5" style="text-align:center;padding:20px;color:#888">No transactions found.</td></tr>`}
          <tr class="total-row">
            <td colspan="2"><strong>Closing Balance</strong></td>
            <td class="right"><strong>${fmtHtml(summary.totalBilled)}</strong></td>
            <td class="right credit"><strong>${fmtHtml(summary.totalPaid)}</strong></td>
            <td class="right ${summary.balance > 0 ? "balance-due" : "balance-credit'"}"><strong>${fmtHtml(Math.abs(summary.balance))}${summary.balance < 0 ? " (Cr)" : ""}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="footer">
        <strong>${s.companyName || "Ganesh Supplier"}</strong>
        ${s.companyAddress ? ` &mdash; ${s.companyAddress.replace(/\n/g, ", ")}` : ""}
        ${s.contactNo ? ` &mdash; ${s.contactNo}` : ""}
        <br/><p style="margin-top:4px;">Statement generated on ${now}</p>
      </div>`;
  };

  const handlePrintStatement = () => {
    printPDF(buildStatementHtml(), `Statement - ${customerName}`);
  };

  const handleWhatsAppStatement = () => {
    if (!customer) return;
    // First trigger PDF download
    printPDF(buildStatementHtml(), `Statement - ${customerName}`);
    // Then open WhatsApp after short delay
    setTimeout(() => {
      const phone = customer.phone || "";
      if (!phone) {
        return;
      }
      let clean = phone.replace(/\D/g, "");
      if (clean.startsWith("0")) clean = `91${clean.slice(1)}`;
      if (clean.length === 10) clean = `91${clean}`;
      const s = loadCompanySettings();
      const companyName = s.companyName || "Ganesh Supplier";
      const balanceText =
        summary.balance > 0
          ? `Outstanding Balance: \u20B9${summary.balance.toFixed(2)}`
          : summary.balance < 0
            ? `Credit Balance: \u20B9${Math.abs(summary.balance).toFixed(2)}`
            : "Balance: Nil (Fully Paid)";
      const message = `Dear ${customerName},\n\nPlease find below your account statement from ${companyName}.\n\nTotal Billed: \u20B9${summary.totalBilled.toFixed(2)}\nTotal Paid: \u20B9${summary.totalPaid.toFixed(2)}\n${balanceText}\n\nThe complete statement PDF has been downloaded. Please save and share it as needed.\n\nThank you for your business!`;
      window.open(
        `https://wa.me/${clean}?text=${encodeURIComponent(message)}`,
        "_blank",
      );
    }, 800);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Customer Statements</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            View complete transaction history per customer
          </p>
        </div>
        {selectedId && !loading && (
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={handlePrintStatement}
              className="gap-2"
              data-ocid="statements.print.button"
            >
              <Printer size={15} />
              Print / Download PDF
            </Button>
            {customer?.phone && (
              <Button
                variant="outline"
                onClick={handleWhatsAppStatement}
                className="gap-2 text-green-600 border-green-200 hover:bg-green-50"
                data-ocid="statements.whatsapp.button"
              >
                <MessageCircle size={15} />
                Send via WhatsApp
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Searchable customer combobox */}
      <div className="max-w-xs relative" ref={comboboxRef}>
        <input
          type="text"
          value={searchText}
          onChange={handleSearchChange}
          onFocus={() => setShowDropdown(true)}
          onBlur={handleBlur}
          placeholder="Search or select a customer..."
          className="w-full border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-background"
          data-ocid="statements.customer.select"
          autoComplete="off"
        />
        {showDropdown && (
          <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-popover border rounded-md shadow-lg max-h-60 overflow-y-auto">
            {filteredCustomers.length === 0 ? (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                No customers found
              </div>
            ) : (
              filteredCustomers.map((c) => (
                <button
                  key={c.id.toString()}
                  type="button"
                  onMouseDown={() => handleSelectCustomer(c)}
                  className={`w-full text-left px-3 py-2 text-sm hover:bg-muted cursor-pointer transition-colors ${
                    c.id.toString() === selectedId
                      ? "bg-primary/10 font-medium"
                      : ""
                  }`}
                >
                  {c.name}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {!selectedId ? (
        <div className="p-16 text-center" data-ocid="statements.empty_state">
          <BookOpen
            size={48}
            className="mx-auto text-muted-foreground/30 mb-4"
          />
          <p className="text-muted-foreground">
            Select a customer to view their statement.
          </p>
        </div>
      ) : loading ? (
        <div className="space-y-4" data-ocid="statements.loading_state">
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-48 w-full" />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="shadow-card border-0">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={16} className="text-primary" />
                  <p className="text-sm text-muted-foreground">Total Billed</p>
                </div>
                <p className="text-2xl font-bold">{fmt(summary.totalBilled)}</p>
              </CardContent>
            </Card>
            <Card className="shadow-card border-0">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={16} className="text-success" />
                  <p className="text-sm text-muted-foreground">Total Paid</p>
                </div>
                <p className="text-2xl font-bold text-success">
                  {fmt(summary.totalPaid)}
                </p>
              </CardContent>
            </Card>
            <Card className="shadow-card border-0">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Clock size={16} className="text-warning" />
                  <p className="text-sm text-muted-foreground">Outstanding</p>
                </div>
                <p
                  className={`text-2xl font-bold ${
                    summary.balance > 0 ? "text-warning" : "text-success"
                  }`}
                >
                  {fmt(Math.abs(summary.balance))}
                  {summary.balance < 0 ? " (credit)" : ""}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Transaction Ledger */}
          <div className="bg-card rounded-xl shadow-card overflow-hidden">
            <div className="px-5 py-3 border-b bg-muted/20">
              <span className="text-sm font-semibold">Transaction Ledger</span>
            </div>
            {transactions.length === 0 ? (
              <div
                className="p-12 text-center text-muted-foreground text-sm"
                data-ocid="statements.transactions.empty_state"
              >
                No transactions found.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Date
                    </th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Description
                    </th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Debit
                    </th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Credit
                    </th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Balance
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, idx) => (
                    <tr
                      key={tx.stableKey}
                      className="border-b last:border-0 hover:bg-muted/20"
                      data-ocid={`statements.item.${idx + 1}`}
                    >
                      <td className="px-5 py-3 text-muted-foreground">
                        {tx.date}
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              tx.type === "invoice"
                                ? "bg-warning"
                                : "bg-success"
                            }`}
                          />
                          {tx.description}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right font-medium">
                        {tx.debit > 0 ? (
                          <span className="text-warning">{fmt(tx.debit)}</span>
                        ) : (
                          "\u2014"
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-medium">
                        {tx.credit > 0 ? (
                          <span className="text-success">{fmt(tx.credit)}</span>
                        ) : (
                          "\u2014"
                        )}
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-semibold ${
                          tx.balance > 0 ? "text-warning" : "text-success"
                        }`}
                      >
                        {fmt(Math.abs(tx.balance))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
