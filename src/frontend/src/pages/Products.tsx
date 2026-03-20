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
import type { ProductWithPrice } from "@/hooks/useQueries";
import {
  useAddProduct,
  useBulkUpsertProducts,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "@/hooks/useQueries";
import {
  Download,
  FileDown,
  Package,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

type ProductForm = { name: string; unit: string; price: number };
const empty: ProductForm = { name: "", unit: "Kgs", price: 0 };

const UNIT_OPTIONS = ["Kgs", "Each", "Box", "Dozen", "Litre", "Piece"];

function downloadCSV(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function Products() {
  const { data: products = [], isLoading } = useProducts();
  const addMut = useAddProduct();
  const updateMut = useUpdateProduct();
  const deleteMut = useDeleteProduct();
  const bulkMut = useBulkUpsertProducts();

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductWithPrice | null>(null);
  const [form, setForm] = useState<ProductForm>(empty);
  const [deleteTarget, setDeleteTarget] = useState<ProductWithPrice | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(empty);
    setOpen(true);
  };

  const openEdit = (p: ProductWithPrice) => {
    setEditing(p);
    setForm({ name: p.name, unit: p.unit, price: p.price });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, ...form });
        toast.success("Product updated");
      } else {
        await addMut.mutateAsync(form);
        toast.success("Product added");
      }
      setOpen(false);
    } catch {
      toast.error("Operation failed");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync(deleteTarget.id);
      toast.success("Product deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleDownloadTemplate = () => {
    const csv = "Product Name,Product Unit,Product Price\nTomato,Kgs,25.00";
    downloadCSV("products_template.csv", csv);
    toast.success("Template downloaded");
  };

  const handleDownloadProducts = () => {
    if (products.length === 0) {
      toast.error("No products to download");
      return;
    }
    const rows = products.map(
      (p) => `${p.name},${p.unit},${p.price.toFixed(2)}`,
    );
    const csv = ["Product Name,Product Unit,Product Price", ...rows].join("\n");
    downloadCSV("products.csv", csv);
    toast.success(`Downloaded ${products.length} products`);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      const text = await file.text();
      const cleaned = text.replace(/^\uFEFF/, "");
      const lines = cleaned.split(/\r?\n/).filter((l) => l.trim());
      const dataLines = lines.slice(1);
      const items: [string, string, number][] = dataLines
        .map((line) => {
          const parts = line.split(",");
          const name = parts[0]?.trim() ?? "";
          const unit = parts[1]?.trim() ?? "Kgs";
          const price = Number.parseFloat(parts[2]?.trim() ?? "0") || 0;
          return [name, unit, price] as [string, string, number];
        })
        .filter(([name]) => name.length > 0);

      if (items.length === 0) {
        toast.error("No valid rows found in CSV");
        return;
      }

      await bulkMut.mutateAsync(items);
      toast.success(`${items.length} product(s) uploaded successfully`);
    } catch {
      toast.error("Failed to parse or upload CSV");
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage your product catalog
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadTemplate}
            data-ocid="products.template_download.button"
            className="gap-1.5"
          >
            <FileDown size={14} /> Template
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadProducts}
            data-ocid="products.download_button"
            className="gap-1.5"
          >
            <Download size={14} /> Download
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={bulkMut.isPending}
            data-ocid="products.upload_button"
            className="gap-1.5"
          >
            <Upload size={14} />
            {bulkMut.isPending ? "Uploading..." : "Upload CSV"}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            onClick={openAdd}
            size="sm"
            data-ocid="products.add_button"
            className="gap-1.5"
          >
            <Plus size={14} /> Add Product
          </Button>
        </div>
      </div>

      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3" data-ocid="products.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-16 text-center" data-ocid="products.empty_state">
            <Package
              size={40}
              className="mx-auto text-muted-foreground/40 mb-3"
            />
            <p className="text-muted-foreground">
              No products yet. Add your first product or upload a CSV.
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
                  Product Name
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Product Unit
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Product Price
                </th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => (
                <tr
                  key={p.id.toString()}
                  className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                  data-ocid={`products.item.${idx + 1}`}
                >
                  <td className="px-5 py-3 text-muted-foreground">{idx + 1}</td>
                  <td className="px-5 py-3 font-medium">{p.name}</td>
                  <td className="px-5 py-3">
                    <span className="bg-accent text-accent-foreground px-2 py-0.5 rounded text-xs font-medium">
                      {p.unit}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-medium">
                    ₹{p.price.toFixed(2)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(p)}
                        data-ocid={`products.edit_button.${idx + 1}`}
                      >
                        <Pencil size={14} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(p)}
                        data-ocid={`products.delete_button.${idx + 1}`}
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
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-ocid="products.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Product Name *</Label>
              <Input
                data-ocid="products.name.input"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. Tomato"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Product Unit</Label>
              <Input
                data-ocid="products.unit.input"
                list="unit-options"
                value={form.unit}
                onChange={(e) =>
                  setForm((p) => ({ ...p, unit: e.target.value }))
                }
                placeholder="Kgs / Each / Box..."
              />
              <datalist id="unit-options">
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>
            <div className="space-y-1.5">
              <Label>Product Price (₹)</Label>
              <Input
                data-ocid="products.price.input"
                type="number"
                min={0}
                step={0.01}
                value={form.price}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    price: Number.parseFloat(e.target.value) || 0,
                  }))
                }
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              data-ocid="products.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={addMut.isPending || updateMut.isPending}
              data-ocid="products.save_button"
            >
              {addMut.isPending || updateMut.isPending
                ? "Saving..."
                : editing
                  ? "Update"
                  : "Add Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <DialogContent data-ocid="products.delete_dialog">
          <DialogHeader>
            <DialogTitle>Delete Product</DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">
            Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="products.delete_cancel_button"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMut.isPending}
              data-ocid="products.delete_confirm_button"
            >
              {deleteMut.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
