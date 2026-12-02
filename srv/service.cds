using { invoice.approval as db } from '../db/schema';

@path: '/invoice'
service InvoiceService {

  @restrict: [
    { grant: 'READ', to: ['Viewer', 'Approver'] },
    { grant: '*',    to: 'Approver' }
  ]
  entity Invoices as projection on db.Invoices actions {

    @requires: 'Approver'
    action approveInvoice() returns Invoices;

    @requires: 'Approver'
    action rejectInvoice(reason : String(255)) returns Invoices;
  };
}