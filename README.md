# Invoice Approval Service

An invoice approval app built on SAP Business Technology Platform (BTP) with the SAP Cloud Application Programming Model (CAP) and a Fiori Elements UI.

Approvers can approve or reject invoices. Viewers can only read them. The roles are enforced on the server, not just in the UI.

## Screenshots

### Invoice list after approvals and a rejection

![Invoice list](images/invoice-list.png)

INV-1001 and INV-1002 are APPROVED, INV-1003 is REJECTED, and INV-1004 is still OPEN.

### Role rules and actions (`srv/service.cds`)

![Service definition](images/service-cds.png)

Viewers can read invoices. Only Approvers can run the approve and reject actions.

### Data model (`db/schema.cds`)

![Data model](images/schema-cds.png)

The `Invoices` entity holds the invoice details, status, approver, approval time, and rejection reason.

## Features

- Invoice data model defined in CDS (`db/schema.cds`)
- OData V4 service at `/invoice` with role-based access (`srv/service.cds`)
- Business rules in JavaScript (`srv/service.js`):
  - Only OPEN invoices can be approved or rejected (409 Conflict otherwise)
  - Rejection requires a reason (400 Bad Request otherwise)
  - Amount must be greater than zero
  - Approver ID and timestamp are saved automatically
- Fiori Elements list report and object page generated from annotations (`srv/annotations.cds`)
- Automated tests with Jest (`test/`)

## Tech Stack

- SAP CAP (Node.js), `@sap/cds` 9
- SQLite for local development
- SAP Fiori Elements (SAPUI5)
- Jest for tests

## Project Structure

```
db/schema.cds          Data model (Invoices entity)
db/data/*.csv          Seed data (four sample invoices)
srv/service.cds        API definition and role rules
srv/service.js         Business logic
srv/annotations.cds    Fiori UI annotations
app/project1/          Generated Fiori app
test/                  Automated tests
package.json           Dependencies, scripts, and login users
```

## Roles

| Role     | Read invoices | Approve / Reject | Create / Change |
|----------|---------------|------------------|-----------------|
| Viewer   | Yes           | No (403)         | No              |
| Approver | Yes           | Yes              | Yes             |

Local test users (mocked authentication):

| Username | Role     | Password        |
|----------|----------|-----------------|
| `alice`  | Approver | any value       |
| `bob`    | Viewer   | any value       |

## Prerequisites

- Node.js LTS
- npm
- Git

## Getting Started

```bash
git clone https://github.com/Nishaweb-developer/invoice-approval-service.git
cd invoice-approval-service
npm install
```

### Run the service and the Fiori app

```bash
npm run watch-project1
```

Open `http://localhost:4004/project1/index.html` and sign in as `alice` or `bob`.

### Run the API only

```bash
npm run watch
```

### Reset the data

The approve and reject actions change the local database. To restore the four sample invoices:

```bash
npx cds deploy
```

### Run the tests

```bash
npx cds deploy && npm test
```

## API Examples

Approve an invoice as Alice:

```bash
curl -u alice:x -X POST -H "Content-Type: application/json" -d '{}' \
  "http://localhost:4004/invoice/Invoices(ID=3f1c9a10-0000-4000-8000-000000000001)/InvoiceService.approveInvoice"
```

Try the same as Bob (returns 403 Forbidden):

```bash
curl -u bob:x -X POST -H "Content-Type: application/json" -d '{}' \
  "http://localhost:4004/invoice/Invoices(ID=3f1c9a10-0000-4000-8000-000000000003)/InvoiceService.approveInvoice"
```

## Troubleshooting

- **"@sap/cds was loaded from different locations"** appears in the log when the SAP Business Application Studio dev space has a global copy of `@sap/cds`. It's an environment issue. If the app works, you can ignore it.
- **Port 4004 already in use:** stop the old process with `lsof -i :4004`, then `kill <PID>`.

## Roadmap

- Connect approvals to an on-premise ABAP system through SAP Integration Suite
- Deploy to SAP BTP Cloud Foundry with XSUAA authentication
- Add the approve and reject actions to the Fiori object page

## Author

Nisha, SAP Integration Developer
GitHub: [@Nishaweb-developer](https://github.com/Nishaweb-developer)

## License

Add a license if you want others to reuse the code. Without one, the default is all rights reserved.
