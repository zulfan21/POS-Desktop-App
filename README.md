# POS System - Offline Desktop Application

A fully offline desktop Point of Sale (POS) application built with **Electron + React + Vite**. Uses **React Context** for state management and a **JSON file** as the database.

## Features

- **100% Offline** - No internet connection required
- **JSON Database** - Local file storage using Node.js fs module
- **React Context** - AuthContext and DataContext (NO Zustand/Redux)
- **Multi-User & Role System** - Admin and Cashier roles
- **Product Management** - With variants support (size, color, etc.)
- **POS System** - Cart functionality with variant selection
- **Transaction System** - Automatic profit calculation
- **Financial Reports** - Daily, weekly, monthly filters with charts
- **Export to Excel** - Using exceljs
- **Backup & Restore** - JSON database export/import
- **Receipt System** - Printable receipts
- **Payment System** - Cash, QRIS, and Card payments

## Default Logins

| Role | Username | Password |
|------|----------|----------|
| Admin | `admin` | `admin` |
| Cashier | `cashier` | `cashier123` |

## User Roles

### Admin
- Full access to all features
- Manage products and users
- View reports (including profit/loss)
- Backup & restore

### Cashier
- Access Dashboard and POS only
- Cannot access reports, users, or settings

## Tech Stack

- Electron
- React + Vite + TypeScript
- TailwindCSS
- shadcn/ui
- React Context (State Management)
- Framer Motion (Animations)
- Recharts (Charts)
- ExcelJS (Excel Export)

## Development

### Install Dependencies

```bash
npm install
```

### Run in Development Mode

```bash
# Terminal 1: Start Vite dev server
npm run dev

# Terminal 2: Start Electron
npm run electron
```

Or use the combined command:

```bash
npm run electron:dev
```

### Build for Production

```bash
npm run build
```

### Package as Desktop App

```bash
npm run dist
```

## Database Structure

The application uses a single JSON file (`database.json`) stored in the user's data directory:

```json
{
  "users": [
    {
      "id": 1,
      "name": "Administrator",
      "username": "admin",
      "password": "admin",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Cashier",
      "username": "cashier",
      "password": "cashier123",
      "role": "cashier"
    }
  ],
  "products": [],
  "variants": [],
  "transactions": [],
  "transaction_items": []
}
```

## Profit Calculation

Profit is automatically calculated for each transaction:

```
Profit per item = (Selling Price - Cost Price) × Quantity

Total Profit = Sum of all item profits in transaction
```

## Folder Structure

```
├── electron/           # Electron main process
│   ├── main.js        # Main entry point with IPC handlers
│   └── preload.js     # Preload script
├── src/
│   ├── components/    # React components
│   ├── context/       # React Context (AuthContext, DataContext)
│   ├── pages/         # Page components
│   ├── types/         # TypeScript types
│   └── ...
├── dist/              # Build output
└── package.json
```

## Login Flow

1. User enters username and password
2. Frontend calls `window.electronAPI.login({ username, password })`
3. Backend reads JSON database and validates user
4. Returns `{ success: true, user }` or `{ success: false, message }`
5. Frontend saves user in AuthContext
6. Redirects to main app

## License

MIT
