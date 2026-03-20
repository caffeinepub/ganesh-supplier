import Iter "mo:core/Iter";
import Array "mo:core/Array";
import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";

import Order "mo:core/Order";


actor {
  type Amount = Float;
  type EntityId = Nat;
  type Date = Text;
  type Note = Text;
  type Name = Text;
  type Phone = Text;
  type Address = Text;
  type Unit = Text;
  type Status = Text;

  type Customer = {
    id : EntityId;
    name : Name;
    phone : Phone;
    address : Address;
  };

  // ---- Migration: old Product type (no price) kept for stable compatibility ----
  type OldProduct = {
    id : EntityId;
    name : Name;
    unit : Unit;
  };

  // New Product type with price
  type Product = {
    id : EntityId;
    name : Name;
    unit : Unit;
    price : Amount;
  };

  type PriceEntry = {
    id : EntityId;
    productId : EntityId;
    date : Date;
    pricePerUnit : Amount;
  };

  type InvoiceItem = {
    productId : EntityId;
    productName : Name;
    quantity : Amount;
    unitPrice : Amount;
    amount : Amount;
  };

  type Invoice = {
    id : EntityId;
    customerId : EntityId;
    date : Date;
    status : Status;
    items : [InvoiceItem];
  };

  type Payment = {
    id : EntityId;
    customerId : EntityId;
    invoiceId : ?EntityId;
    amount : Amount;
    date : Date;
    note : Note;
  };

  module Invoice {
    public func compare(inv1 : Invoice, inv2 : Invoice) : Order.Order {
      Int.compare(inv1.id, inv2.id);
    };
  };

  module Payment {
    public func compare(pay1 : Payment, pay2 : Payment) : Order.Order {
      Int.compare(pay1.id, pay2.id);
    };
  };

  // ---- Stable storage (persists across upgrades AND restarts) ----
  stable var stableCustomers : [(EntityId, Customer)] = [];
  stable var stablePrices : [(EntityId, PriceEntry)] = [];
  stable var stableInvoices : [(EntityId, Invoice)] = [];
  stable var stablePayments : [(EntityId, Payment)] = [];
  stable var stableNextId : Nat = 1;

  // ---- Legacy stable vars (kept with OLD type for upgrade compatibility) ----
  stable var stableProducts : [(EntityId, OldProduct)] = [];
  let products = Map.empty<EntityId, OldProduct>();

  // ---- New stable vars for Product with price ----
  stable var stableProductsV2 : [(EntityId, Product)] = [];
  let productsV2 = Map.empty<EntityId, Product>();

  // ---- Other in-memory Maps ----
  let customers = Map.empty<EntityId, Customer>();
  let prices = Map.empty<EntityId, PriceEntry>();
  let invoices = Map.empty<EntityId, Invoice>();
  let payments = Map.empty<EntityId, Payment>();

  var nextId = stableNextId;

  // ---- Restore on startup (runs after every upgrade or restart) ----
  do {
    for ((k, v) in stableCustomers.vals()) { customers.add(k, v) };
    for ((k, v) in stablePrices.vals()) { prices.add(k, v) };
    for ((k, v) in stableInvoices.vals()) { invoices.add(k, v) };
    for ((k, v) in stablePayments.vals()) { payments.add(k, v) };
    nextId := stableNextId;

    for ((k, v) in stableProductsV2.vals()) { productsV2.add(k, v) };

    if (productsV2.size() == 0) {
      if (stableProducts.size() > 0) {
        for ((k, v) in stableProducts.vals()) {
          productsV2.add(k, { id = v.id; name = v.name; unit = v.unit; price = 0.0 });
        };
      } else {
        for ((k, v) in products.entries().toArray().vals()) {
          productsV2.add(k, { id = v.id; name = v.name; unit = v.unit; price = 0.0 });
        };
      };
    };
  };

  // ---- Save all in-memory data to stable vars before upgrade ----
  system func preupgrade() {
    stableCustomers := customers.entries().toArray();
    stablePrices := prices.entries().toArray();
    stableInvoices := invoices.entries().toArray();
    stablePayments := payments.entries().toArray();
    stableNextId := nextId;
    stableProductsV2 := productsV2.entries().toArray();
    stableProducts := [];
  };

  // NOTE: We intentionally do NOT clear stable vars in postupgrade.
  // Stable vars must remain populated so data survives canister restarts
  // (stop/start cycles) in addition to upgrades.
  system func postupgrade() {};

  func generateId() : EntityId {
    let id = nextId;
    nextId += 1;
    id;
  };

  // ---- Customer CRUD ----
  public shared ({ caller }) func addCustomer(name : Name, phone : Phone, address : Address) : async EntityId {
    let id = generateId();
    customers.add(id, { id; name; phone; address });
    id;
  };

  public shared ({ caller }) func updateCustomer(id : EntityId, name : Name, phone : Phone, address : Address) : async () {
    switch (customers.containsKey(id)) {
      case (true) { customers.add(id, { id; name; phone; address }) };
      case (false) { Runtime.trap("Customer not found") };
    };
  };

  public shared ({ caller }) func deleteCustomer(id : EntityId) : async () {
    customers.remove(id);
  };

  public query ({ caller }) func listCustomers() : async [Customer] {
    customers.values().toArray();
  };

  // ---- Product CRUD (uses productsV2) ----
  public shared ({ caller }) func addProduct(name : Name, unit : Unit, price : Amount) : async EntityId {
    let id = generateId();
    productsV2.add(id, { id; name; unit; price });
    id;
  };

  public shared ({ caller }) func updateProduct(id : EntityId, name : Name, unit : Unit, price : Amount) : async () {
    switch (productsV2.containsKey(id)) {
      case (true) { productsV2.add(id, { id; name; unit; price }) };
      case (false) { Runtime.trap("Product not found") };
    };
  };

  public shared ({ caller }) func deleteProduct(id : EntityId) : async () {
    productsV2.remove(id);
  };

  public query ({ caller }) func listProducts() : async [Product] {
    productsV2.values().toArray();
  };

  public shared ({ caller }) func bulkUpsertProducts(items : [(Name, Unit, Amount)]) : async () {
    for ((name, unit, price) in items.vals()) {
      let existing = productsV2.values().find(func(p) { p.name == name });
      switch (existing) {
        case (?p) { productsV2.add(p.id, { id = p.id; name; unit; price }) };
        case (null) {
          let id = generateId();
          productsV2.add(id, { id; name; unit; price });
        };
      };
    };
  };

  public shared ({ caller }) func bulkUpsertCustomers(items : [(Name, Phone, Address)]) : async () {
    for ((name, phone, address) in items.vals()) {
      let existing = customers.values().find(func(c) { c.name == name });
      switch (existing) {
        case (?c) { customers.add(c.id, { id = c.id; name; phone; address }) };
        case (null) {
          let id = generateId();
          customers.add(id, { id; name; phone; address });
        };
      };
    };
  };

  // ---- Daily Pricing ----
  public shared ({ caller }) func setPrice(productId : EntityId, date : Date, pricePerUnit : Amount) : async EntityId {
    let id = generateId();
    prices.add(id, { id; productId; date; pricePerUnit });
    id;
  };

  public query ({ caller }) func getPrice(productId : EntityId, date : Date) : async ?PriceEntry {
    prices.values().find(func(entry) { entry.productId == productId and entry.date == date });
  };

  public query ({ caller }) func listPrices() : async [PriceEntry] {
    prices.values().toArray();
  };

  // ---- Invoice Management ----
  public shared ({ caller }) func createInvoice(customerId : EntityId, date : Date, items : [InvoiceItem]) : async EntityId {
    let id = generateId();
    invoices.add(id, { id; customerId; date; status = "pending"; items });
    id;
  };

  public shared ({ caller }) func updateInvoiceStatus(id : EntityId, status : Status) : async () {
    switch (invoices.get(id)) {
      case (null) { Runtime.trap("Invoice not found") };
      case (?inv) { invoices.add(id, { inv with status }) };
    };
  };

  public shared ({ caller }) func deleteInvoice(id : EntityId) : async () {
    invoices.remove(id);
  };

  public query ({ caller }) func listInvoices() : async [Invoice] {
    invoices.values().toArray();
  };

  public query ({ caller }) func getInvoiceById(id : EntityId) : async ?Invoice {
    invoices.get(id);
  };

  public query ({ caller }) func listInvoicesByCustomer(customerId : EntityId) : async [Invoice] {
    invoices.values().toArray().filter(func(inv) { inv.customerId == customerId });
  };

  // ---- Payment Management ----
  public shared ({ caller }) func recordPayment(customerId : EntityId, invoiceId : ?EntityId, amount : Amount, date : Date, note : Note) : async EntityId {
    let id = generateId();
    payments.add(id, { id; customerId; invoiceId; amount; date; note });
    id;
  };

  public shared ({ caller }) func updatePayment(id : EntityId, customerId : EntityId, invoiceId : ?EntityId, amount : Amount, date : Date, note : Note) : async () {
    switch (payments.containsKey(id)) {
      case (true) { payments.add(id, { id; customerId; invoiceId; amount; date; note }) };
      case (false) { Runtime.trap("Payment not found") };
    };
  };

  public shared ({ caller }) func deletePayment(id : EntityId) : async () {
    payments.remove(id);
  };

  public query ({ caller }) func listPaymentsByCustomer(customerId : EntityId) : async [Payment] {
    payments.values().toArray().filter(func(pmt) { pmt.customerId == customerId });
  };

  public query ({ caller }) func listAllPayments() : async [Payment] {
    payments.values().toArray();
  };

  // ---- Clear Financial Data (invoices + payments only) ----
  public shared ({ caller }) func clearFinancialData() : async () {
    invoices.clear();
    payments.clear();
  };

  // ---- Full Data Replace for Backup/Restore ----
  public shared ({ caller }) func replaceAllData(
    newCustomers : [Customer],
    newProducts : [Product],
    newPrices : [PriceEntry],
    newInvoices : [Invoice],
    newPayments : [Payment],
    newNextId : Nat,
  ) : async () {
    customers.clear();
    productsV2.clear();
    prices.clear();
    invoices.clear();
    payments.clear();

    for (customer in newCustomers.values()) {
      customers.add(customer.id, customer);
    };
    for (product in newProducts.values()) {
      productsV2.add(product.id, product);
    };
    for (price in newPrices.values()) {
      prices.add(price.id, price);
    };
    for (invoice in newInvoices.values()) {
      invoices.add(invoice.id, invoice);
    };
    for (payment in newPayments.values()) {
      payments.add(payment.id, payment);
    };

    nextId := newNextId;
  };
};
