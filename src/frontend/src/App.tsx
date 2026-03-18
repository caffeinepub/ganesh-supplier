import { Toaster } from "@/components/ui/sonner";
import Customers from "@/pages/Customers";
import Dashboard from "@/pages/Dashboard";
import Invoices from "@/pages/Invoices";
import Payments from "@/pages/Payments";
import Pricing from "@/pages/Pricing";
import Products from "@/pages/Products";
import Statements from "@/pages/Statements";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BookOpen,
  CreditCard,
  FileText,
  LayoutDashboard,
  Leaf,
  Menu,
  Package,
  Tag,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

const queryClient = new QueryClient();

type Page =
  | "dashboard"
  | "customers"
  | "products"
  | "pricing"
  | "invoices"
  | "payments"
  | "statements";

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { id: "customers", label: "Customers", icon: <Users size={18} /> },
  { id: "products", label: "Products", icon: <Package size={18} /> },
  { id: "pricing", label: "Pricing", icon: <Tag size={18} /> },
  { id: "invoices", label: "Invoices", icon: <FileText size={18} /> },
  { id: "payments", label: "Payments", icon: <CreditCard size={18} /> },
  { id: "statements", label: "Statements", icon: <BookOpen size={18} /> },
];

function Sidebar({
  current,
  onNavigate,
  isOpen,
  onClose,
}: {
  current: Page;
  onNavigate: (p: Page) => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 bg-black/50 z-30 lg:hidden w-full h-full cursor-default"
          onClick={onClose}
          data-ocid="nav.backdrop"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-[240px] flex flex-col z-40 transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{
          background: "linear-gradient(180deg, #0B3A1A 0%, #082E14 100%)",
        }}
      >
        {/* Brand */}
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "oklch(0.55 0.155 145)" }}
            >
              <Leaf size={18} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-white font-bold text-sm leading-tight">
                Ganesh Supplier
              </p>
              <p className="text-white/50 text-xs">Admin Portal</p>
            </div>
            {/* Close button — mobile only */}
            <button
              type="button"
              onClick={onClose}
              data-ocid="nav.close_button"
              className="lg:hidden text-white/60 hover:text-white p-1 rounded"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-ocid={`nav.${item.id}.link`}
              onClick={() => {
                onNavigate(item.id);
                onClose();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                current === item.id
                  ? "text-white"
                  : "text-white/60 hover:text-white/90 hover:bg-white/5"
              }`}
              style={
                current === item.id
                  ? { background: "oklch(0.55 0.155 145)" }
                  : {}
              }
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10">
          <p className="text-white/30 text-xs text-center">
            &copy; {new Date().getFullYear()}{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/40 hover:text-white/70"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </aside>
    </>
  );
}

function AppContent() {
  const [page, setPage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pageMap: Record<Page, React.ReactNode> = {
    dashboard: <Dashboard />,
    customers: <Customers />,
    products: <Products />,
    pricing: <Pricing />,
    invoices: <Invoices />,
    payments: <Payments />,
    statements: <Statements />,
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        current={page}
        onNavigate={setPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Mobile top header */}
      <header
        className="lg:hidden fixed top-0 left-0 right-0 z-20 flex items-center gap-3 px-4 py-3"
        style={{
          background: "linear-gradient(90deg, #0B3A1A 0%, #0d4520 100%)",
        }}
      >
        <button
          type="button"
          data-ocid="nav.open_modal_button"
          onClick={() => setSidebarOpen(true)}
          className="text-white/80 hover:text-white p-1 rounded"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center"
            style={{ background: "oklch(0.55 0.155 145)" }}
          >
            <Leaf size={14} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm">Ganesh Supplier</span>
        </div>
      </header>

      {/* Main content */}
      <main className="lg:ml-[240px] min-h-screen pt-[52px] lg:pt-0">
        {pageMap[page]}
      </main>

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
