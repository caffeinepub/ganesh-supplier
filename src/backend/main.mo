import Map "mo:core/Map";
import Float "mo:core/Float";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import List "mo:core/List";

actor {
  type Amount = Float;
  type EntityId = Nat;
  type Date = Text;
  type Note = Text;
  type Name = Text;
  type Phone = Text;
  type Address = Text;
  type Unit = Text;
  type Status = Text; // "pending" or "paid"

  // Custom Types
  type Customer = {
    id : EntityId;
    name : Name;
    phone : Phone;
    address : Address;
  };

  type Product = {
    id : EntityId;
    name : Name;
    unit : Unit;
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

  // Modules with compare functions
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

  // Data Stores using Map
  let customers = Map.empty<EntityId, Customer>();
  let products = Map.empty<EntityId, Product>();
  let prices = Map.empty<EntityId, PriceEntry>();
  let invoices = Map.empty<EntityId, Invoice>();
  let payments = Map.empty<EntityId, Payment>();

  var nextId = 1;

  func generateId() : EntityId {
    let id = nextId;
    nextId += 1;
    id;
  };

  // Customer CRUD
  public shared ({ caller }) func addCustomer(name : Name, phone : Phone, address : Address) : async EntityId {
    let id = generateId();
    let customer : Customer = {
      id;
      name;
      phone;
      address;
    };
    customers.add(id, customer);
    id;
  };

  public shared ({ caller }) func updateCustomer(id : EntityId, name : Name, phone : Phone, address : Address) : async () {
    switch (customers.containsKey(id)) {
      case (true) {
        let updated : Customer = {
          id;
          name;
          phone;
          address;
        };
        customers.add(id, updated);
      };
      case (false) {
        Runtime.trap("Customer not found");
      };
    };
  };

  public shared ({ caller }) func deleteCustomer(id : EntityId) : async () {
    customers.remove(id);
  };

  public query ({ caller }) func listCustomers() : async [Customer] {
    customers.values().toArray();
  };

  // Product CRUD
  public shared ({ caller }) func addProduct(name : Name, unit : Unit) : async EntityId {
    let id = generateId();
    let product : Product = {
      id;
      name;
      unit;
    };
    products.add(id, product);
    id;
  };

  public shared ({ caller }) func updateProduct(id : EntityId, name : Name, unit : Unit) : async () {
    switch (products.containsKey(id)) {
      case (true) {
        let updated : Product = {
          id;
          name;
          unit;
        };
        products.add(id, updated);
      };
      case (false) {
        Runtime.trap("Product not found");
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : EntityId) : async () {
    products.remove(id);
  };

  public query ({ caller }) func listProducts() : async [Product] {
    products.values().toArray();
  };

  // Daily Pricing
  public shared ({ caller }) func setPrice(productId : EntityId, date : Date, pricePerUnit : Amount) : async EntityId {
    let id = generateId();
    let priceEntry : PriceEntry = {
      id;
      productId;
      date;
      pricePerUnit;
    };
    prices.add(id, priceEntry);
    id;
  };

  public query ({ caller }) func getPrice(productId : EntityId, date : Date) : async ?PriceEntry {
    prices.values().find(
      func(entry) { entry.productId == productId and entry.date == date }
    );
  };

  public query ({ caller }) func listPrices() : async [PriceEntry] {
    prices.values().toArray();
  };

  // Invoice Management
  public shared ({ caller }) func createInvoice(customerId : EntityId, date : Date, items : [InvoiceItem]) : async EntityId {
    let id = generateId();
    let invoice : Invoice = {
      id;
      customerId;
      date;
      status = "pending";
      items;
    };
    invoices.add(id, invoice);
    id;
  };

  public shared ({ caller }) func updateInvoiceStatus(id : EntityId, status : Status) : async () {
    switch (invoices.get(id)) {
      case (null) {
        Runtime.trap("Invoice not found");
      };
      case (?inv) {
        let updated : Invoice = {
          inv with status;
        };
        invoices.add(id, updated);
      };
    };
  };

  public query ({ caller }) func listInvoices() : async [Invoice] {
    invoices.values().toArray();
  };

  public query ({ caller }) func getInvoiceById(id : EntityId) : async ?Invoice {
    invoices.get(id);
  };

  public query ({ caller }) func listInvoicesByCustomer(customerId : EntityId) : async [Invoice] {
    invoices.values().toArray().filter(
      func(inv) { inv.customerId == customerId }
    );
  };

  // Payment Management
  public shared ({ caller }) func recordPayment(customerId : EntityId, invoiceId : ?EntityId, amount : Amount, date : Date, note : Note) : async EntityId {
    let id = generateId();
    let payment : Payment = {
      id;
      customerId;
      invoiceId;
      amount;
      date;
      note;
    };
    payments.add(id, payment);
    id;
  };

  public query ({ caller }) func listPaymentsByCustomer(customerId : EntityId) : async [Payment] {
    payments.values().toArray().filter(
      func(pmt) { pmt.customerId == customerId }
    );
  };

  public query ({ caller }) func listAllPayments() : async [Payment] {
    payments.values().toArray();
  };
};
