namespace invoice.approval;

using { cuid, managed } from '@sap/cds/common';

entity Invoices : cuid, managed {
  invoiceNumber : String(20) @mandatory;
  vendor        : String(100) @mandatory;
  amount        : Decimal(15,2) @mandatory;
  curren
  cy      : String(3) default 'SAR';
  status        : String(10) enum { OPEN; APPROVED; REJECTED; } default 'OPEN';
  approvedBy    : String(100);
  approvedAt    : Timestamp;
  rejectReason  : String(255);
}
