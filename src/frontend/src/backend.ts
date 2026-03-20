/* eslint-disable */

// @ts-nocheck

import { Actor, HttpAgent, type HttpAgentOptions, type ActorConfig, type Agent, type ActorSubclass } from "@icp-sdk/core/agent";
import type { Principal } from "@icp-sdk/core/principal";
import { idlFactory, type _SERVICE } from "./declarations/backend.did";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
function some<T>(value: T): Some<T> {
    return { __kind__: "Some", value: value };
}
function none(): None {
    return { __kind__: "None" };
}
function isNone<T>(option: Option<T>): option is None {
    return option.__kind__ === "None";
}
function isSome<T>(option: Option<T>): option is Some<T> {
    return option.__kind__ === "Some";
}
function unwrap<T>(option: Option<T>): T {
    if (isNone(option)) { throw new Error("unwrap: none"); }
    return option.value;
}
function candid_some<T>(value: T): [T] { return [value]; }
function candid_none<T>(): [] { return []; }
function record_opt_to_undefined<T>(arg: T | null): T | undefined {
    return arg == null ? undefined : arg;
}
export class ExternalBlob {
    _blob?: Uint8Array<ArrayBuffer> | null;
    directURL: string;
    onProgress?: (percentage: number) => void = undefined;
    private constructor(directURL: string, blob: Uint8Array<ArrayBuffer> | null){
        if (blob) { this._blob = blob; }
        this.directURL = directURL;
    }
    static fromURL(url: string): ExternalBlob { return new ExternalBlob(url, null); }
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob {
        const url = URL.createObjectURL(new Blob([new Uint8Array(blob)], { type: 'application/octet-stream' }));
        return new ExternalBlob(url, blob);
    }
    public async getBytes(): Promise<Uint8Array<ArrayBuffer>> {
        if (this._blob) { return this._blob; }
        const response = await fetch(this.directURL);
        const blob = await response.blob();
        this._blob = new Uint8Array(await blob.arrayBuffer());
        return this._blob;
    }
    public getDirectURL(): string { return this.directURL; }
    public withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob {
        this.onProgress = onProgress;
        return this;
    }
}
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
import type { Amount as _Amount, Date as _Date, EntityId as _EntityId, Invoice as _Invoice, Note as _Note, Payment as _Payment, PriceEntry as _PriceEntry } from "./declarations/backend.did.d.ts";
export class Backend implements backendInterface {
    constructor(private actor: ActorSubclass<_SERVICE>, private _uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, private _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, private processError?: (error: unknown) => never){}
    async addCustomer(arg0: Name, arg1: Phone, arg2: Address): Promise<EntityId> {
        if (this.processError) {
            try { return await this.actor.addCustomer(arg0, arg1, arg2); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.addCustomer(arg0, arg1, arg2); }
    }
    async addProduct(arg0: Name, arg1: Unit, arg2: Amount): Promise<EntityId> {
        if (this.processError) {
            try { return await this.actor.addProduct(arg0, arg1, arg2); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.addProduct(arg0, arg1, arg2); }
    }
    async bulkUpsertProducts(arg0: Array<[Name, Unit, Amount]>): Promise<void> {
        if (this.processError) {
            try { return await this.actor.bulkUpsertProducts(arg0); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.bulkUpsertProducts(arg0); }
    }
    async createInvoice(arg0: EntityId, arg1: Date_, arg2: Array<InvoiceItem>): Promise<EntityId> {
        if (this.processError) {
            try { return await this.actor.createInvoice(arg0, arg1, arg2); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.createInvoice(arg0, arg1, arg2); }
    }
    async deleteCustomer(arg0: EntityId): Promise<void> {
        if (this.processError) {
            try { return await this.actor.deleteCustomer(arg0); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.deleteCustomer(arg0); }
    }
    async deleteProduct(arg0: EntityId): Promise<void> {
        if (this.processError) {
            try { return await this.actor.deleteProduct(arg0); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.deleteProduct(arg0); }
    }
    async getInvoiceById(arg0: EntityId): Promise<Invoice | null> {
        if (this.processError) {
            try { const r = await this.actor.getInvoiceById(arg0); return from_candid_opt_n1(this._uploadFile, this._downloadFile, r); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { const r = await this.actor.getInvoiceById(arg0); return from_candid_opt_n1(this._uploadFile, this._downloadFile, r); }
    }
    async getPrice(arg0: EntityId, arg1: Date_): Promise<PriceEntry | null> {
        if (this.processError) {
            try { const r = await this.actor.getPrice(arg0, arg1); return from_candid_opt_n2(this._uploadFile, this._downloadFile, r); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { const r = await this.actor.getPrice(arg0, arg1); return from_candid_opt_n2(this._uploadFile, this._downloadFile, r); }
    }
    async listAllPayments(): Promise<Array<Payment>> {
        if (this.processError) {
            try { const r = await this.actor.listAllPayments(); return from_candid_vec_n3(this._uploadFile, this._downloadFile, r); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { const r = await this.actor.listAllPayments(); return from_candid_vec_n3(this._uploadFile, this._downloadFile, r); }
    }
    async listCustomers(): Promise<Array<Customer>> {
        if (this.processError) {
            try { return await this.actor.listCustomers(); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.listCustomers(); }
    }
    async listInvoices(): Promise<Array<Invoice>> {
        if (this.processError) {
            try { return await this.actor.listInvoices(); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.listInvoices(); }
    }
    async listInvoicesByCustomer(arg0: EntityId): Promise<Array<Invoice>> {
        if (this.processError) {
            try { return await this.actor.listInvoicesByCustomer(arg0); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.listInvoicesByCustomer(arg0); }
    }
    async listPaymentsByCustomer(arg0: EntityId): Promise<Array<Payment>> {
        if (this.processError) {
            try { const r = await this.actor.listPaymentsByCustomer(arg0); return from_candid_vec_n3(this._uploadFile, this._downloadFile, r); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { const r = await this.actor.listPaymentsByCustomer(arg0); return from_candid_vec_n3(this._uploadFile, this._downloadFile, r); }
    }
    async listPrices(): Promise<Array<PriceEntry>> {
        if (this.processError) {
            try { return await this.actor.listPrices(); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.listPrices(); }
    }
    async listProducts(): Promise<Array<Product>> {
        if (this.processError) {
            try { return await this.actor.listProducts(); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.listProducts(); }
    }
    async recordPayment(arg0: EntityId, arg1: EntityId | null, arg2: Amount, arg3: Date_, arg4: Note): Promise<EntityId> {
        if (this.processError) {
            try { return await this.actor.recordPayment(arg0, to_candid_opt_n7(this._uploadFile, this._downloadFile, arg1), arg2, arg3, arg4); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.recordPayment(arg0, to_candid_opt_n7(this._uploadFile, this._downloadFile, arg1), arg2, arg3, arg4); }
    }
    async setPrice(arg0: EntityId, arg1: Date_, arg2: Amount): Promise<EntityId> {
        if (this.processError) {
            try { return await this.actor.setPrice(arg0, arg1, arg2); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.setPrice(arg0, arg1, arg2); }
    }
    async updateCustomer(arg0: EntityId, arg1: Name, arg2: Phone, arg3: Address): Promise<void> {
        if (this.processError) {
            try { return await this.actor.updateCustomer(arg0, arg1, arg2, arg3); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.updateCustomer(arg0, arg1, arg2, arg3); }
    }
    async updateInvoiceStatus(arg0: EntityId, arg1: Status): Promise<void> {
        if (this.processError) {
            try { return await this.actor.updateInvoiceStatus(arg0, arg1); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.updateInvoiceStatus(arg0, arg1); }
    }
    async updateProduct(arg0: EntityId, arg1: Name, arg2: Unit, arg3: Amount): Promise<void> {
        if (this.processError) {
            try { return await this.actor.updateProduct(arg0, arg1, arg2, arg3); } catch (e) { this.processError(e); throw new Error("unreachable"); }
        } else { return await this.actor.updateProduct(arg0, arg1, arg2, arg3); }
    }
}
function from_candid_Payment_n4(_uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, value: _Payment): Payment {
    return from_candid_record_n5(_uploadFile, _downloadFile, value);
}
function from_candid_opt_n1(_uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, value: [] | [_Invoice]): Invoice | null {
    return value.length === 0 ? null : value[0];
}
function from_candid_opt_n2(_uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, value: [] | [_PriceEntry]): PriceEntry | null {
    return value.length === 0 ? null : value[0];
}
function from_candid_opt_n6(_uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, value: [] | [_EntityId]): EntityId | null {
    return value.length === 0 ? null : value[0];
}
function from_candid_record_n5(_uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, value: {
    id: _EntityId;
    date: _Date;
    note: _Note;
    invoiceId: [] | [_EntityId];
    customerId: _EntityId;
    amount: _Amount;
}): { id: EntityId; date: Date_; note: Note; invoiceId?: EntityId; customerId: EntityId; amount: Amount; } {
    return {
        id: value.id,
        date: value.date,
        note: value.note,
        invoiceId: record_opt_to_undefined(from_candid_opt_n6(_uploadFile, _downloadFile, value.invoiceId)),
        customerId: value.customerId,
        amount: value.amount
    };
}
function from_candid_vec_n3(_uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, value: Array<_Payment>): Array<Payment> {
    return value.map((x)=>from_candid_Payment_n4(_uploadFile, _downloadFile, x));
}
function to_candid_opt_n7(_uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, value: EntityId | null): [] | [_EntityId] {
    return value === null ? candid_none() : candid_some(value);
}
export interface CreateActorOptions {
    agent?: Agent;
    agentOptions?: HttpAgentOptions;
    actorOptions?: ActorConfig;
    processError?: (error: unknown) => never;
}
export function createActor(canisterId: string, _uploadFile: (file: ExternalBlob) => Promise<Uint8Array>, _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>, options: CreateActorOptions = {}): Backend {
    const agent = options.agent || HttpAgent.createSync({ ...options.agentOptions });
    if (options.agent && options.agentOptions) {
        console.warn("Detected both agent and agentOptions passed to createActor. Ignoring agentOptions and proceeding with the provided agent.");
    }
    const actor = Actor.createActor<_SERVICE>(idlFactory, { agent, canisterId: canisterId, ...options.actorOptions });
    return new Backend(actor, _uploadFile, _downloadFile, options.processError);
}
