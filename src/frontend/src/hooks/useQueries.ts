import type {
  Customer,
  Invoice,
  InvoiceItem,
  Payment,
  PriceEntry,
  Product,
} from "@/backend";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

export function useCustomers() {
  const { actor, isFetching } = useActor();
  return useQuery<Customer[]>({
    queryKey: ["customers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCustomers();
    },
    enabled: !!actor && !isFetching,
  });
}

export type ProductWithPrice = Product & { price: number };

export function useProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<ProductWithPrice[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) return [];
      const items = await actor.listProducts();
      return items.map((p: any) => ({ ...p, price: p.price ?? 0 }));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useInvoices() {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice[]>({
    queryKey: ["invoices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listInvoices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useInvoicesByCustomer(customerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Invoice[]>({
    queryKey: ["invoices", "customer", customerId?.toString()],
    queryFn: async () => {
      if (!actor || !customerId) return [];
      return actor.listInvoicesByCustomer(customerId);
    },
    enabled: !!actor && !isFetching && !!customerId,
  });
}

export function usePayments() {
  const { actor, isFetching } = useActor();
  return useQuery<Payment[]>({
    queryKey: ["payments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAllPayments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePaymentsByCustomer(customerId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Payment[]>({
    queryKey: ["payments", "customer", customerId?.toString()],
    queryFn: async () => {
      if (!actor || !customerId) return [];
      return actor.listPaymentsByCustomer(customerId);
    },
    enabled: !!actor && !isFetching && !!customerId,
  });
}

export function usePrices() {
  const { actor, isFetching } = useActor();
  return useQuery<PriceEntry[]>({
    queryKey: ["prices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listPrices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { name: string; phone: string; address: string }) =>
      actor!.addCustomer(vars.name, vars.phone, vars.address),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useUpdateCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      id: bigint;
      name: string;
      phone: string;
      address: string;
    }) => actor!.updateCustomer(vars.id, vars.name, vars.phone, vars.address),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useDeleteCustomer() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteCustomer(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }),
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { name: string; unit: string; price: number }) =>
      actor!.addProduct(vars.name, vars.unit, vars.price),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      id: bigint;
      name: string;
      unit: string;
      price: number;
    }) => actor!.updateProduct(vars.id, vars.name, vars.unit, vars.price),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteProduct(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useBulkUpsertProducts() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: [string, string, number][]) =>
      actor!.bulkUpsertProducts(items),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useSetPrice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { productId: bigint; date: string; price: number }) =>
      actor!.setPrice(vars.productId, vars.date, vars.price),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["prices"] }),
  });
}

export function useCreateInvoice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      customerId: bigint;
      date: string;
      items: InvoiceItem[];
    }) => actor!.createInvoice(vars.customerId, vars.date, vars.items),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useUpdateInvoiceStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: bigint; status: string }) =>
      actor!.updateInvoiceStatus(vars.id, vars.status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useDeleteInvoice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deleteInvoice(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
  });
}

export function useRecordPayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      customerId: bigint;
      invoiceId: bigint | null;
      amount: number;
      date: string;
      note: string;
    }) =>
      actor!.recordPayment(
        vars.customerId,
        vars.invoiceId,
        vars.amount,
        vars.date,
        vars.note,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useUpdatePayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      id: bigint;
      customerId: bigint;
      invoiceId: bigint | null;
      amount: number;
      date: string;
      note: string;
    }) =>
      actor!.updatePayment(
        vars.id,
        vars.customerId,
        vars.invoiceId,
        vars.amount,
        vars.date,
        vars.note,
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useDeletePayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => actor!.deletePayment(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["invoices"] });
    },
  });
}

export function useClearFinancialData() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => actor!.clearFinancialData(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
    },
  });
}
