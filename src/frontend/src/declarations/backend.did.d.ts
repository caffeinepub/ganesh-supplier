/* eslint-disable */

// @ts-nocheck

import type { ActorMethod } from '@icp-sdk/core/agent';
import type { IDL } from '@icp-sdk/core/candid';
import type { Principal } from '@icp-sdk/core/principal';

export type Address = string;
export type Amount = number;
export interface Customer {
  'id' : EntityId,
  'name' : Name,
  'address' : Address,
  'phone' : Phone,
}
export type Date = string;
export type EntityId = bigint;
export interface Invoice {
  'id' : EntityId,
  'status' : Status,
  'date' : Date,
  'customerId' : EntityId,
  'items' : Array<InvoiceItem>,
}
export interface InvoiceItem {
  'productId' : EntityId,
  'productName' : Name,
  'quantity' : Amount,
  'unitPrice' : Amount,
  'amount' : Amount,
}
export type Name = string;
export type Note = string;
export interface Payment {
  'id' : EntityId,
  'date' : Date,
  'note' : Note,
  'invoiceId' : [] | [EntityId],
  'customerId' : EntityId,
  'amount' : Amount,
}
export type Phone = string;
export interface PriceEntry {
  'id' : EntityId,
  'date' : Date,
  'productId' : EntityId,
  'pricePerUnit' : Amount,
}
export interface Product { 'id' : EntityId, 'name' : Name, 'unit' : Unit, 'price' : Amount }
export type Status = string;
export type Unit = string;
export interface _SERVICE {
  'addCustomer' : ActorMethod<[Name, Phone, Address], EntityId>,
  'addProduct' : ActorMethod<[Name, Unit, Amount], EntityId>,
  'bulkUpsertProducts' : ActorMethod<[Array<[Name, Unit, Amount]>], undefined>,
  'createInvoice' : ActorMethod<[EntityId, Date, Array<InvoiceItem>], EntityId>,
  'deleteCustomer' : ActorMethod<[EntityId], undefined>,
  'deleteProduct' : ActorMethod<[EntityId], undefined>,
  'getInvoiceById' : ActorMethod<[EntityId], [] | [Invoice]>,
  'getPrice' : ActorMethod<[EntityId, Date], [] | [PriceEntry]>,
  'listAllPayments' : ActorMethod<[], Array<Payment>>,
  'listCustomers' : ActorMethod<[], Array<Customer>>,
  'listInvoices' : ActorMethod<[], Array<Invoice>>,
  'listInvoicesByCustomer' : ActorMethod<[EntityId], Array<Invoice>>,
  'listPaymentsByCustomer' : ActorMethod<[EntityId], Array<Payment>>,
  'listPrices' : ActorMethod<[], Array<PriceEntry>>,
  'listProducts' : ActorMethod<[], Array<Product>>,
  'recordPayment' : ActorMethod<
    [EntityId, [] | [EntityId], Amount, Date, Note],
    EntityId
  >,
  'setPrice' : ActorMethod<[EntityId, Date, Amount], EntityId>,
  'updateCustomer' : ActorMethod<[EntityId, Name, Phone, Address], undefined>,
  'updateInvoiceStatus' : ActorMethod<[EntityId, Status], undefined>,
  'updateProduct' : ActorMethod<[EntityId, Name, Unit, Amount], undefined>,
}
export declare const idlService: IDL.ServiceClass;
export declare const idlInitArgs: IDL.Type[];
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
