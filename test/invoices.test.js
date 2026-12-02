const cds = require('@sap/cds');
const { GET, POST } = cds.test(__dirname + '/..');

const approver = { auth: { username: 'alice' } };
const viewer   = { auth: { username: 'bob' } };
const ID1 = '3f1c9a10-0000-4000-8000-000000000001';
const ID2 = '3f1c9a10-0000-4000-8000-000000000002';
const ID3 = '3f1c9a10-0000-4000-8000-000000000003';

const statusOf = async (promise) => {
  try {
    const res = await promise;
    return res.status;
  } catch (err) {
    return err.response?.status ?? err.status;
  }
};

test('viewer can read invoices', async () => {
  const res = await GET('/invoice/Invoices', viewer);
  expect(res.status).toBe(200);
  expect(res.data.value.length).toBeGreaterThan(0);
});

test('approver can approve an OPEN invoice', async () => {
  const res = await POST(`/invoice/Invoices(ID=${ID1})/InvoiceService.approveInvoice`, {}, approver);
  expect(res.status).toBe(200);
  expect(res.data.status).toBe('APPROVED');
});

test('second decision is blocked with 409', async () => {
  const status = await statusOf(
    POST(`/invoice/Invoices(ID=${ID1})/InvoiceService.rejectInvoice`, { reason: 'late' }, approver));
  expect(status).toBe(409);
});

test('approver can reject with a reason', async () => {
  const res = await POST(`/invoice/Invoices(ID=${ID2})/InvoiceService.rejectInvoice`,
    { reason: 'Duplicate invoice' }, approver);
  expect(res.status).toBe(200);
  expect(res.data.rejectReason).toBe('Duplicate invoice');
});

test('viewer cannot approve (403)', async () => {
  const status = await statusOf(
    POST(`/invoice/Invoices(ID=${ID3})/InvoiceService.approveInvoice`, {}, viewer));
  expect(status).toBe(403);
});

test('negative amount is rejected (400)', async () => {
  const status = await statusOf(
    POST('/invoice/Invoices', { invoiceNumber: 'INV-X', vendor: 'Test', amount: -5 }, approver));
  expect(status).toBe(400);
});