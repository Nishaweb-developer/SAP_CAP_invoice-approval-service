const cds = require('@sap/cds');
const { SELECT, UPDATE } = cds.ql;

module.exports = class InvoiceService extends cds.ApplicationService {
  init() {
    const { Invoices } = this.entities;

    // Validation
    this.before(['CREATE', 'UPDATE'], Invoices, (req) => {
      const { amount } = req.data;
      if (amount !== undefined && amount <= 0) {
        req.error(400, 'Amount must be greater than zero', 'amount');
      }
    });

    // Only OPEN invoices can be decided
    const loadOpen = async (req) => {
      const id = req.params[0].ID ?? req.params[0];
      const inv = await this.run(SELECT.one.from(Invoices).where({ ID: id }));
      if (!inv) return req.reject(404, 'Invoice not found');
      if (inv.status !== 'OPEN') {
        return req.reject(409, `Invoice is already ${inv.status}`);
      }
      return { id };
    };

    this.on('approveInvoice', Invoices, async (req) => {
      const { id } = await loadOpen(req);
      await this.run(UPDATE(Invoices, id).with({
        status: 'APPROVED',
        approvedBy: req.user.id,
        approvedAt: new Date().toISOString(),
        rejectReason: null
      }));
      return this.run(SELECT.one.from(Invoices).where({ ID: id }));
    });

    this.on('rejectInvoice', Invoices, async (req) => {
      if (!req.data.reason) return req.reject(400, 'A rejection reason is required', 'reason');
      const { id } = await loadOpen(req);
      await this.run(UPDATE(Invoices, id).with({
        status: 'REJECTED',
        approvedBy: req.user.id,
        approvedAt: new Date().toISOString(),
        rejectReason: req.data.reason
      }));
      return this.run(SELECT.one.from(Invoices).where({ ID: id }));
    });

    return super.init();
  }
};