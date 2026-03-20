/* eslint-disable */

// @ts-nocheck

import { IDL } from '@icp-sdk/core/candid';

export const Name = IDL.Text;
export const Phone = IDL.Text;
export const Address = IDL.Text;
export const EntityId = IDL.Nat;
export const Unit = IDL.Text;
export const Date = IDL.Text;
export const Amount = IDL.Float64;
export const InvoiceItem = IDL.Record({
  'productId' : EntityId,
  'productName' : Name,
  'quantity' : Amount,
  'unitPrice' : Amount,
  'amount' : Amount,
});
export const Status = IDL.Text;
export const Invoice = IDL.Record({
  'id' : EntityId,
  'status' : Status,
  'date' : Date,
  'customerId' : EntityId,
  'items' : IDL.Vec(InvoiceItem),
});
export const PriceEntry = IDL.Record({
  'id' : EntityId,
  'date' : Date,
  'productId' : EntityId,
  'pricePerUnit' : Amount,
});
export const Note = IDL.Text;
export const Payment = IDL.Record({
  'id' : EntityId,
  'date' : Date,
  'note' : Note,
  'invoiceId' : IDL.Opt(EntityId),
  'customerId' : EntityId,
  'amount' : Amount,
});
export const Customer = IDL.Record({
  'id' : EntityId,
  'name' : Name,
  'address' : Address,
  'phone' : Phone,
});
export const Product = IDL.Record({
  'id' : EntityId,
  'name' : Name,
  'unit' : Unit,
  'price' : Amount,
});

export const idlService = IDL.Service({
  'addCustomer' : IDL.Func([Name, Phone, Address], [EntityId], []),
  'addProduct' : IDL.Func([Name, Unit, Amount], [EntityId], []),
  'bulkUpsertProducts' : IDL.Func([IDL.Vec(IDL.Tuple(Name, Unit, Amount))], [], []),
  'createInvoice' : IDL.Func(
      [EntityId, Date, IDL.Vec(InvoiceItem)],
      [EntityId],
      [],
    ),
  'deleteCustomer' : IDL.Func([EntityId], [], []),
  'deleteProduct' : IDL.Func([EntityId], [], []),
  'getInvoiceById' : IDL.Func([EntityId], [IDL.Opt(Invoice)], ['query']),
  'getPrice' : IDL.Func([EntityId, Date], [IDL.Opt(PriceEntry)], ['query']),
  'listAllPayments' : IDL.Func([], [IDL.Vec(Payment)], ['query']),
  'listCustomers' : IDL.Func([], [IDL.Vec(Customer)], ['query']),
  'listInvoices' : IDL.Func([], [IDL.Vec(Invoice)], ['query']),
  'listInvoicesByCustomer' : IDL.Func(
      [EntityId],
      [IDL.Vec(Invoice)],
      ['query'],
    ),
  'listPaymentsByCustomer' : IDL.Func(
      [EntityId],
      [IDL.Vec(Payment)],
      ['query'],
    ),
  'listPrices' : IDL.Func([], [IDL.Vec(PriceEntry)], ['query']),
  'listProducts' : IDL.Func([], [IDL.Vec(Product)], ['query']),
  'recordPayment' : IDL.Func(
      [EntityId, IDL.Opt(EntityId), Amount, Date, Note],
      [EntityId],
      [],
    ),
  'setPrice' : IDL.Func([EntityId, Date, Amount], [EntityId], []),
  'updateCustomer' : IDL.Func([EntityId, Name, Phone, Address], [], []),
  'updateInvoiceStatus' : IDL.Func([EntityId, Status], [], []),
  'updateProduct' : IDL.Func([EntityId, Name, Unit, Amount], [], []),
});

export const idlInitArgs = [];

export const idlFactory = ({ IDL }) => {
  const Name = IDL.Text;
  const Phone = IDL.Text;
  const Address = IDL.Text;
  const EntityId = IDL.Nat;
  const Unit = IDL.Text;
  const Date = IDL.Text;
  const Amount = IDL.Float64;
  const InvoiceItem = IDL.Record({
    'productId' : EntityId,
    'productName' : Name,
    'quantity' : Amount,
    'unitPrice' : Amount,
    'amount' : Amount,
  });
  const Status = IDL.Text;
  const Invoice = IDL.Record({
    'id' : EntityId,
    'status' : Status,
    'date' : Date,
    'customerId' : EntityId,
    'items' : IDL.Vec(InvoiceItem),
  });
  const PriceEntry = IDL.Record({
    'id' : EntityId,
    'date' : Date,
    'productId' : EntityId,
    'pricePerUnit' : Amount,
  });
  const Note = IDL.Text;
  const Payment = IDL.Record({
    'id' : EntityId,
    'date' : Date,
    'note' : Note,
    'invoiceId' : IDL.Opt(EntityId),
    'customerId' : EntityId,
    'amount' : Amount,
  });
  const Customer = IDL.Record({
    'id' : EntityId,
    'name' : Name,
    'address' : Address,
    'phone' : Phone,
  });
  const Product = IDL.Record({
    'id' : EntityId,
    'name' : Name,
    'unit' : Unit,
    'price' : Amount,
  });
  
  return IDL.Service({
    'addCustomer' : IDL.Func([Name, Phone, Address], [EntityId], []),
    'addProduct' : IDL.Func([Name, Unit, Amount], [EntityId], []),
    'bulkUpsertProducts' : IDL.Func([IDL.Vec(IDL.Tuple(Name, Unit, Amount))], [], []),
    'createInvoice' : IDL.Func(
        [EntityId, Date, IDL.Vec(InvoiceItem)],
        [EntityId],
        [],
      ),
    'deleteCustomer' : IDL.Func([EntityId], [], []),
    'deleteProduct' : IDL.Func([EntityId], [], []),
    'getInvoiceById' : IDL.Func([EntityId], [IDL.Opt(Invoice)], ['query']),
    'getPrice' : IDL.Func([EntityId, Date], [IDL.Opt(PriceEntry)], ['query']),
    'listAllPayments' : IDL.Func([], [IDL.Vec(Payment)], ['query']),
    'listCustomers' : IDL.Func([], [IDL.Vec(Customer)], ['query']),
    'listInvoices' : IDL.Func([], [IDL.Vec(Invoice)], ['query']),
    'listInvoicesByCustomer' : IDL.Func(
        [EntityId],
        [IDL.Vec(Invoice)],
        ['query'],
      ),
    'listPaymentsByCustomer' : IDL.Func(
        [EntityId],
        [IDL.Vec(Payment)],
        ['query'],
      ),
    'listPrices' : IDL.Func([], [IDL.Vec(PriceEntry)], ['query']),
    'listProducts' : IDL.Func([], [IDL.Vec(Product)], ['query']),
    'recordPayment' : IDL.Func(
        [EntityId, IDL.Opt(EntityId), Amount, Date, Note],
        [EntityId],
        [],
      ),
    'setPrice' : IDL.Func([EntityId, Date, Amount], [EntityId], []),
    'updateCustomer' : IDL.Func([EntityId, Name, Phone, Address], [], []),
    'updateInvoiceStatus' : IDL.Func([EntityId, Status], [], []),
    'updateProduct' : IDL.Func([EntityId, Name, Unit, Amount], [], []),
  });
};

export const init = ({ IDL }) => { return []; };
