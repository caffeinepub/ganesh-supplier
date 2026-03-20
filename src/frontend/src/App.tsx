import { Toaster } from "@/components/ui/sonner";
import AdminSettings from "@/pages/AdminSettings";
import Backup from "@/pages/Backup";
import Customers from "@/pages/Customers";
import Dashboard from "@/pages/Dashboard";
import Invoices from "@/pages/Invoices";
import Payments from "@/pages/Payments";
import Products from "@/pages/Products";
import Statements from "@/pages/Statements";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BookOpen,
  CreditCard,
  DatabaseBackup,
  FileText,
  LayoutDashboard,
  Leaf,
  Lock,
  LogOut,
  Menu,
  Package,
  Settings,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";

const ADMIN_ID = "admings.com";
const ADMIN_PASSWORD = "Admin@1234";

const queryClient = new QueryClient();

type Page =
  | "dashboard"
  | "customers"
  | "products"
  | "invoices"
  | "payments"
  | "statements"
  | "backup"
  | "settings";

const NAV_ITEMS: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
  { id: "customers", label: "Customers", icon: <Users size={18} /> },
  { id: "products", label: "Products", icon: <Package size={18} /> },
  { id: "invoices", label: "Invoices", icon: <FileText size={18} /> },
  { id: "payments", label: "Payments", icon: <CreditCard size={18} /> },
  { id: "statements", label: "Statements", icon: <BookOpen size={18} /> },
  {
    id: "backup",
    label: "Backup & Restore",
    icon: <DatabaseBackup size={18} />,
  },
  { id: "settings", label: "Admin Settings", icon: <Settings size={18} /> },
];

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (id.trim() === ADMIN_ID && password === ADMIN_PASSWORD) {
      setError("");
      onLogin();
    } else {
      setError("Invalid Admin ID or Password");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background:
          "linear-gradient(135deg, #0B3A1A 0%, #082E14 60%, #041a0c 100%)",
      }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
            style={{ background: "oklch(0.55 0.155 145)" }}
          >
            <Leaf size={28} className="text-white" />
          </div>
          <h1 className="text-white text-2xl font-bold">Ganesh Supplier</h1>
          <p className="text-white/50 text-sm mt-1">Admin Portal</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur">
          <div className="flex items-center gap-2 mb-6">
            <Lock size={16} className="text-white/60" />
            <h2 className="text-white font-semibold text-base">Admin Login</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-id"
                className="block text-white/70 text-xs font-medium mb-1.5"
              >
                Admin ID
              </label>
              <input
                id="admin-id"
                type="text"
                value={id}
                onChange={(e) => {
                  setId(e.target.value);
                  setError("");
                }}
                placeholder="Enter admin ID"
                autoComplete="username"
                className="w-full bg-white/10 border border-white/15 rounded-lg px-3 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-green-500/60 focus:ring-1 focus:ring-green-500/30 transition"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-white/70 text-xs font-medium mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  placeholder="Enter password"
                  autoComplete="current-password"
                  className="w-full bg-white/10 border border-white/15 rounded-lg px-3 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-green-500/60 focus:ring-1 focus:ring-green-500/30 transition pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 text-xs"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-red-400 text-xs font-medium">{error}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg text-white text-sm font-semibold transition-all active:scale-95"
              style={{ background: "oklch(0.55 0.155 145)" }}
            >
              Login
            </button>
          </form>
        </div>

        <p className="text-white/20 text-xs text-center mt-6">
          &copy; {new Date().getFullYear()} Ganesh Supplier
        </p>
      </div>
    </div>
  );
}

function Sidebar({
  current,
  onNavigate,
  isOpen,
  onClose,
  onLogout,
}: {
  current: Page;
  onNavigate: (p: Page) => void;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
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

        {/* Logout + Footer */}
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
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
  const [loggedIn, setLoggedIn] = useState(false);

  if (!loggedIn) {
    return <LoginPage onLogin={() => setLoggedIn(true)} />;
  }

  const pageMap: Record<Page, React.ReactNode> = {
    dashboard: <Dashboard />,
    customers: <Customers />,
    products: <Products />,
    invoices: <Invoices />,
    payments: <Payments />,
    statements: <Statements />,
    backup: <Backup />,
    settings: <AdminSettings />,
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        current={page}
        onNavigate={setPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={() => setLoggedIn(false)}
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
