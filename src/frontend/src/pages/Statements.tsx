import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCustomers,
  useInvoicesByCustomer,
  usePaymentsByCustomer,
} from "@/hooks/useQueries";
import { printPDF } from "@/utils/printPDF";
import {
  BookOpen,
  CheckCircle,
  Clock,
  Printer,
  TrendingUp,
} from "lucide-react";
import { useMemo, useState } from "react";

const fmt = (n: number) => `₹${n.toFixed(2)}`;
const fmtHtml = (n: number) => `&#8377;${n.toFixed(2)}`;

export default function Statements() {
  const { data: customers = [] } = useCustomers();
  const [selectedId, setSelectedId] = useState<string>("");
  const customerId = selectedId ? BigInt(selectedId) : null;

  const { data: invoices = [], isLoading: invLoading } =
    useInvoicesByCustomer(customerId);
  const { data: payments = [], isLoading: payLoading } =
    usePaymentsByCustomer(customerId);

  const loading = invLoading || payLoading;

  const customerName =
    customers.find((c) => c.id.toString() === selectedId)?.name ?? "";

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
        description: `Payment${p.note ? ` — ${p.note}` : ""}${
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

  const handlePrintStatement = () => {
    const now = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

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

    const html = `
      <div class="header">
        <div class="brand">
          <h1>Ganesh Supplier</h1>
          <p>Vegetable Supply Business</p>
        </div>
        <div class="doc-title">
          <h2>Customer Statement</h2>
          <p>Generated: ${now}</p>
        </div>
      </div>
      <div class="meta-section">
        <div class="meta-block">
          <p><strong>Customer:</strong> ${customerName}</p>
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
            <td class="right ${summary.balance > 0 ? "balance-due" : "balance-credit"}"><strong>${fmtHtml(Math.abs(summary.balance))}${summary.balance < 0 ? " (Cr)" : ""}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="footer">
        <p>Statement generated on ${now} &mdash; Ganesh Supplier</p>
      </div>`;

    printPDF(html, `Statement - ${customerName}`);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Customer Statements</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            View complete transaction history per customer
          </p>
        </div>
        {selectedId && !loading && (
          <Button
            variant="outline"
            onClick={handlePrintStatement}
            className="gap-2"
            data-ocid="statements.print.button"
          >
            <Printer size={15} />
            Print / Download PDF
          </Button>
        )}
      </div>

      <div className="max-w-xs">
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger data-ocid="statements.customer.select">
            <SelectValue placeholder="Select a customer" />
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
                          "—"
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-medium">
                        {tx.credit > 0 ? (
                          <span className="text-success">{fmt(tx.credit)}</span>
                        ) : (
                          "—"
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
