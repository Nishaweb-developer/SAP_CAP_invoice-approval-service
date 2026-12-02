using InvoiceService from './service';

annotate InvoiceService.Invoices with @(
  UI.HeaderInfo: {
    TypeName: 'Invoice',
    TypeNamePlural: 'Invoices',
    Title: { Value: invoiceNumber },
    Description: { Value: vendor }
  },
  UI.SelectionFields: [ status, vendor ],
  UI.LineItem: [
    { $Type: 'UI.DataField', Value: invoiceNumber, Label: 'Invoice' },
    { $Type: 'UI.DataField', Value: vendor,        Label: 'Vendor' },
    { $Type: 'UI.DataField', Value: amount,        Label: 'Amount' },
    { $Type: 'UI.DataField', Value: currency,      Label: 'Currency' },
    { $Type: 'UI.DataField', Value: status,        Label: 'Status' },
    { $Type: 'UI.DataFieldForAction', Action: 'InvoiceService.approveInvoice', Label: 'Approve' },
    { $Type: 'UI.DataFieldForAction', Action: 'InvoiceService.rejectInvoice',  Label: 'Reject' }
  ],
  UI.Facets: [
    { $Type: 'UI.ReferenceFacet', Label: 'Details', Target: '@UI.FieldGroup#Details' }
  ],
  UI.FieldGroup #Details: {
    Data: [
      { Value: invoiceNumber }, { Value: vendor },
      { Value: amount },        { Value: currency },
      { Value: status },        { Value: approvedBy },
      { Value: approvedAt },    { Value: rejectReason }
    ]
  }
);
