import type { Invoice } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomers, useInvoices, usePayments } from "@/hooks/useQueries";
import { CheckCircle, Clock, FileText, TrendingUp } from "lucide-react";
import { useMemo } from "react";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export default function Dashboard() {
  const { data: invoices = [], isLoading: invLoading } = useInvoices();
  const { data: payments = [], isLoading: payLoading } = usePayments();
  const { data: customers = [] } = useCustomers();

  const stats = useMemo(() => {
    const totalSales = invoices.reduce(
      (s, inv) => s + inv.items.reduce((a, i) => a + i.amount, 0),
      0,
    );
    const paidInvoices = invoices.filter((i) => i.status === "paid");
    const paidAmount = payments.reduce((s, p) => s + p.amount, 0);
    const pending = totalSales - paidAmount;
    return { totalSales, paidAmount, pending, paidInvoices };
  }, [invoices, payments]);

  const recent = useMemo(
    () =>
      [...invoices].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6),
    [invoices],
  );

  const loading = invLoading || payLoading;

  const statusColor = (s: string) => {
    if (s === "paid") return "bg-success/15 text-success border-success/30";
    if (s === "partial") return "bg-warning/15 text-warning border-warning/30";
    return "bg-orange-50 text-orange-600 border-orange-200";
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Overview of your business performance
          </p>
        </div>
        <Badge variant="outline" className="text-xs">
          {customers.length} Customers
        </Badge>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4" data-ocid="dashboard.section">
        <Card className="shadow-card border-0 overflow-hidden">
          <CardContent className="p-0">
            <div
              className="p-5 text-white"
              style={{
                background: "linear-gradient(135deg, #1E8E2E 0%, #0F6F22 100%)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/80 text-sm font-medium">Total Sales</p>
                <TrendingUp size={18} className="text-white/70" />
              </div>
              {loading ? (
                <Skeleton className="h-8 w-28 bg-white/20" />
              ) : (
                <p
                  className="text-3xl font-bold tracking-tight"
                  data-ocid="dashboard.total_sales.card"
                >
                  {fmt(stats.totalSales)}
                </p>
              )}
              <p className="text-white/60 text-xs mt-1">
                {invoices.length} invoices total
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card border-0 overflow-hidden">
          <CardContent className="p-0">
            <div
              className="p-5 text-white"
              style={{
                background: "linear-gradient(135deg, #F59E0B 0%, #D97706 100%)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/80 text-sm font-medium">
                  Pending Amount
                </p>
                <Clock size={18} className="text-white/70" />
              </div>
              {loading ? (
                <Skeleton className="h-8 w-28 bg-white/20" />
              ) : (
                <p
                  className="text-3xl font-bold tracking-tight"
                  data-ocid="dashboard.pending_amount.card"
                >
                  {fmt(Math.max(0, stats.pending))}
                </p>
              )}
              <p className="text-white/60 text-xs mt-1">Outstanding balance</p>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card border-0 overflow-hidden">
          <CardContent className="p-0">
            <div
              className="p-5 text-white"
              style={{
                background: "linear-gradient(135deg, #1E8E2E 0%, #0F6F22 100%)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/80 text-sm font-medium">
                  Payments Received
                </p>
                <CheckCircle size={18} className="text-white/70" />
              </div>
              {loading ? (
                <Skeleton className="h-8 w-28 bg-white/20" />
              ) : (
                <p
                  className="text-3xl font-bold tracking-tight"
                  data-ocid="dashboard.payments_received.card"
                >
                  {fmt(stats.paidAmount)}
                </p>
              )}
              <p className="text-white/60 text-xs mt-1">
                {payments.length} payments recorded
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices */}
      <Card className="shadow-card border-0">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FileText size={16} className="text-primary" />
            <CardTitle className="text-base font-semibold">
              Recent Invoices
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3" data-ocid="dashboard.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : recent.length === 0 ? (
            <div
              className="p-10 text-center text-muted-foreground text-sm"
              data-ocid="dashboard.empty_state"
            >
              No invoices yet. Create your first invoice.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Invoice #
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
                </tr>
              </thead>
              <tbody>
                {recent.map((inv: Invoice, idx: number) => (
                  <tr
                    key={inv.id.toString()}
                    className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                    data-ocid={`dashboard.invoice.item.${idx + 1}`}
                  >
                    <td className="px-5 py-3 font-medium">
                      #{inv.id.toString()}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {inv.date}
                    </td>
                    <td className="px-5 py-3 font-semibold">
                      {fmt(inv.items.reduce((s, i) => s + i.amount, 0))}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${statusColor(inv.status)}`}
                      >
                        {inv.status || "pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
