import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Address = string;
export interface InvoiceItem {
    productId: EntityId;
    productName: Name;
    quantity: Amount;
    unitPrice: Amount;
    amount: Amount;
}
export type Date_ = string;
export type EntityId = bigint;
export type Phone = string;
export type Name = string;
export interface Payment {
    id: EntityId;
    date: Date_;
    note: Note;
    invoiceId?: EntityId;
    customerId: EntityId;
    amount: Amount;
}
export type Amount = number;
export interface Customer {
    id: EntityId;
    name: Name;
    address: Address;
    phone: Phone;
}
export interface Invoice {
    id: EntityId;
    status: Status;
    date: Date_;
    customerId: EntityId;
    items: Array<InvoiceItem>;
}
export interface PriceEntry {
    id: EntityId;
    date: Date_;
    productId: EntityId;
    pricePerUnit: Amount;
}
export type Unit = string;
export type Status = string;
export interface Product {
    id: EntityId;
    name: Name;
    unit: Unit;
    price: Amount;
}
export type Note = string;
export interface backendInterface {
    addCustomer(name: Name, phone: Phone, address: Address): Promise<EntityId>;
    addProduct(name: Name, unit: Unit, price: Amount): Promise<EntityId>;
    bulkUpsertProducts(items: Array<[Name, Unit, Amount]>): Promise<void>;
    createInvoice(customerId: EntityId, date: Date_, items: Array<InvoiceItem>): Promise<EntityId>;
    deleteCustomer(id: EntityId): Promise<void>;
    deleteProduct(id: EntityId): Promise<void>;
    getInvoiceById(id: EntityId): Promise<Invoice | null>;
    getPrice(productId: EntityId, date: Date_): Promise<PriceEntry | null>;
    listAllPayments(): Promise<Array<Payment>>;
    listCustomers(): Promise<Array<Customer>>;
    listInvoices(): Promise<Array<Invoice>>;
    listInvoicesByCustomer(customerId: EntityId): Promise<Array<Invoice>>;
    listPaymentsByCustomer(customerId: EntityId): Promise<Array<Payment>>;
    listPrices(): Promise<Array<PriceEntry>>;
    listProducts(): Promise<Array<Product>>;
    recordPayment(customerId: EntityId, invoiceId: EntityId | null, amount: Amount, date: Date_, note: Note): Promise<EntityId>;
    setPrice(productId: EntityId, date: Date_, pricePerUnit: Amount): Promise<EntityId>;
    updateCustomer(id: EntityId, name: Name, phone: Phone, address: Address): Promise<void>;
    updateInvoiceStatus(id: EntityId, status: Status): Promise<void>;
    updateProduct(id: EntityId, name: Name, unit: Unit, price: Amount): Promise<void>;
}
