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
import { usePrices, useProducts, useSetPrice } from "@/hooks/useQueries";
import { PlusCircle, Tag } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const today = () => new Date().toISOString().split("T")[0];

export default function Pricing() {
  const { data: products = [] } = useProducts();
  const { data: prices = [], isLoading } = usePrices();
  const setPriceMut = useSetPrice();

  const [form, setForm] = useState({ productId: "", date: today(), price: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productId) {
      toast.error("Select a product");
      return;
    }
    const price = Number.parseFloat(form.price);
    if (Number.isNaN(price) || price <= 0) {
      toast.error("Enter a valid price");
      return;
    }
    try {
      await setPriceMut.mutateAsync({
        productId: BigInt(form.productId),
        date: form.date,
        price,
      });
      toast.success("Price set successfully");
      setForm((p) => ({ ...p, price: "" }));
    } catch {
      toast.error("Failed to set price");
    }
  };

  const getProductName = (id: bigint) =>
    products.find((p) => p.id === id)?.name ?? `#${id}`;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Pricing</h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Set daily prices for your products
        </p>
      </div>

      <Card className="shadow-card border-0 max-w-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <PlusCircle size={16} className="text-primary" />
            <CardTitle className="text-base">Set Price</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Product *</Label>
              <Select
                value={form.productId}
                onValueChange={(v) => setForm((p) => ({ ...p, productId: v }))}
              >
                <SelectTrigger data-ocid="pricing.product.select">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id.toString()} value={p.id.toString()}>
                      {p.name} ({p.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Date *</Label>
              <Input
                type="date"
                data-ocid="pricing.date.input"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Price per Unit (₹) *</Label>
              <Input
                type="number"
                step="0.01"
                data-ocid="pricing.price.input"
                value={form.price}
                onChange={(e) =>
                  setForm((p) => ({ ...p, price: e.target.value }))
                }
                placeholder="0.00"
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={setPriceMut.isPending}
              data-ocid="pricing.submit_button"
            >
              {setPriceMut.isPending ? "Setting..." : "Set Price"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="bg-card rounded-xl shadow-card overflow-hidden">
        <div className="px-5 py-3 border-b bg-muted/20 flex items-center gap-2">
          <Tag size={14} className="text-primary" />
          <span className="text-sm font-semibold">Price History</span>
        </div>
        {isLoading ? (
          <div className="p-6 space-y-3" data-ocid="pricing.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : prices.length === 0 ? (
          <div
            className="p-12 text-center text-muted-foreground text-sm"
            data-ocid="pricing.empty_state"
          >
            No prices set yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Product
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Date
                </th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Price / Unit
                </th>
              </tr>
            </thead>
            <tbody>
              {[...prices]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((pe, idx) => (
                  <tr
                    key={pe.id.toString()}
                    className="border-b last:border-0 hover:bg-muted/20"
                    data-ocid={`pricing.item.${idx + 1}`}
                  >
                    <td className="px-5 py-3 font-medium">
                      {getProductName(pe.productId)}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {pe.date}
                    </td>
                    <td className="px-5 py-3 font-semibold">
                      ₹{pe.pricePerUnit.toFixed(2)}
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
