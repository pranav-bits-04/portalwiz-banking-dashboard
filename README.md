# PortalWiz Enterprise Bank Account Management Dashboard

A high-performance, enterprise-grade banking application built to demonstrate modern scalable architecture, reactive forms validation, service layer separation, asynchronous stream management (RxJS patterns), and an AI-powered financial advisory assistant.

---

## 🏛️ 1. Technology Stack & Architectural Overview

| Category | Technology | Description |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 19 / Angular Equivalent** | Component-driven UI with strong TypeScript typing and strict DTO interfaces. |
| **Language** | **TypeScript 5.8+** | Comprehensive domain models, interfaces, and strict type safety across all layers. |
| **Design System & Styling** | **Tailwind CSS** | Clean, high-contrast enterprise corporate palette, custom scrollbars, and accessible controls. |
| **Forms & Validation** | **Reactive Form Model** | Single reusable form with synchronous format checks, regex engines, and asynchronous uniqueness validation. |
| **State & Stream Management**| **RxJS Debounce & Stream Pipeline** | 350ms input debouncing, request cancellation, and centralized API interceptors. |
| **Data Visualization** | **Recharts** | Interactive portfolio breakdown donut charts and monthly liquidity area trend graphs. |
| **Backend & REST Core** | **Node.js & Express** | In-memory atomic banking ledger supporting multi-criteria filtering, pagination, and audit logging. |
| **AI Copilot** | **Google Gemini AI (`@google/genai`)** | Server-side AI banking advisor (`gemini-3.5-flash` & `gemini-3.1-pro-preview` with High Thinking Mode). |

---

## 📂 2. Clean Architecture & Project Directory Structure

```
├── README.md                      # Comprehensive technical documentation & setup guide
├── metadata.json                  # Application metadata & capabilities
├── package.json                   # Dependencies & npm build scripts
├── server.ts                      # Express REST API backend & Gemini AI orchestration
├── src/
│   ├── types.ts                   # Domain models (BankAccount, Transaction, DTOs, Enums)
│   ├── main.tsx                   # React root entry point
│   ├── App.tsx                    # Shell router, hash sync & global state coordinators
│   ├── index.css                  # Global Tailwind CSS tokens
│   │
│   ├── core/                      # Angular Core Layer Equivalents
│   │   ├── services/              # Singleton HTTP Services (AccountService, TransactionService, DashboardService)
│   │   ├── interceptors/          # API Client & network error interceptors with latency injection
│   │   └── guards/                # Route authorization & guard abstractions
│   │
│   ├── context/                   # Context Providers
│   │   └── ToastContext.tsx       # Global toast notification pipeline (Success, Error, Warning, Info)
│   │
│   ├── hooks/                     # Custom Reactive Hooks (RxJS equivalents)
│   │   └── useDebounce.ts         # RxJS valueChanges.pipe(debounceTime(350)) equivalent
│   │
│   ├── components/common/         # Reusable Shared Components
│   │   ├── Navbar.tsx             # Breadcrumbs, quick search, Dev tools & AI trigger
│   │   ├── Sidebar.tsx            # Persistent navigation menu with badge counters
│   │   ├── StatCard.tsx           # Reusable metric card with delta trends
│   │   ├── Pagination.tsx         # Enterprise table pagination & page-size selector
│   │   ├── ConfirmDialog.tsx      # Accessible modal for destructive deletion actions
│   │   ├── TransactionModal.tsx   # Deposit / Withdrawal business-rule engine
│   │   ├── AiAdvisorDrawer.tsx    # Multi-turn Gemini AI assistant with Thinking Mode
│   │   ├── Badges.tsx             # AccountStatusBadge & AccountTypeBadge
│   │   ├── LoadingSkeleton.tsx    # Table and profile detail skeleton placeholders
│   │   └── EmptyState.tsx         # Empty state & error retry banner
│   │
│   └── features/                  # Feature Modules
│       ├── dashboard/             # Executive analytics & chart visualizers
│       │   └── DashboardView.tsx
│       ├── accounts/              # Account directory, reactive form & profile
│       │   ├── AccountListView.tsx
│       │   ├── AccountFormView.tsx
│       │   └── AccountDetailsView.tsx
│       ├── transactions/          # Global audit ledger & CSV statement exporter
│       │   └── TransactionsView.tsx
│       └── architecture/          # Technical design system & Angular concept comparison
│           └── ArchitectureView.tsx
```

---

## 🎯 3. Application Scope & Core Functionalities

### 1. Executive Dashboard (`/dashboard` or `#/dashboard`)
- **KPI Metrics**: Total Accounts, Active Accounts, Inactive Accounts, and Total Portfolio Balance.
- **Account Type Distribution**: Interactive Donut chart displaying Savings, Current, and Salary distributions.
- **Monthly Capital Flow**: Visual trend chart showing inflow credits vs. outflow debits.
- **Recent Ledger Stream**: Live feed of the latest transactions with direct account navigation.

### 2. Accounts Directory (`/accounts` or `#/accounts`)
- **Enterprise Table**: Account Number, Customer Name, Account Type, Branch, Available Balance, Status, and Created Date.
- **Advanced Controls**:
  - Live search with 350ms debounce (queries account number, name, email, branch).
  - Multi-column sorting (Balance, Name, Date, Account Number).
  - Filter pills for Account Type (Savings / Current / Salary) and Status (Active / Inactive).
  - One-click Clear Filters action.
  - Full pagination controls (rows per page: 5, 10, 15, 25).
  - Loading skeleton states, empty states, and error retry triggers.
  - CSV export of the entire directory.

### 3. Add & Edit Reactive Account Form (`/accounts/add`, `/accounts/:id/edit`)
- **One Reusable Form** handling both creation and modification.
- **Strict Validations**:
  - `Customer Name`: Required, minimum 3 characters.
  - `Account Number`: Required, 6 to 16 numeric digits with real-time uniqueness validation.
  - `Account Type`: Enum validation (Savings / Current / Salary).
  - `Branch & IFSC Code`: Automatic IFSC resolution upon branch selection.
  - `Initial Balance`: Must be 0 or greater.
  - `Email`: Strict RFC-compliant email pattern.
  - `Mobile Number`: Exactly 10 digits with non-numeric character sanitation.
  - `Autofill Demo Utility`: One-click rapid population of realistic test profiles.

### 4. Account Details Profile (`/accounts/:id`)
- Deep-linked detail view with route parameterization.
- Customer KYC card, branch contact info, cashflow metrics, and complete ledger table.
- One-click CSV statement generation.

### 5. Transaction Engine (Deposit & Withdrawal)
- Modal dialog with real-time validation:
  - **Amount Rule**: Must be greater than 0 (`amount > 0`).
  - **Overdraft Prevention**: Withdrawal amount cannot exceed available balance (`amount <= balance`).
  - **Dormancy/Inactive Lock**: Inactive accounts are blocked from transacting.
  - **Atomic Balance Update**: Real-time balance recalculation and new ledger entry creation.

### 6. Delete Confirmation
- Accessible confirmation modal (`ConfirmDialog`) prompting the operator before record removal.
- Success toast notification upon successful deletion.

---

## 🔄 4. Angular Concepts & Architecture Translation

| Angular Enterprise Concept | Implementation in this Application |
| :--- | :--- |
| **`@Injectable({ providedIn: 'root' })`** | Singleton service modules (`accountService.ts`, `transactionService.ts`, `dashboardService.ts`). |
| **`ReactiveFormsModule` & `FormGroup`** | Controlled form state with synchronized field-level validation errors, touched states, and dirty checks in `AccountFormView.tsx`. |
| **Async Validators** | Real-time account number uniqueness verification (`checkAccountNumberUnique`). |
| **RxJS `debounceTime(350)` & `switchMap`** | `useDebounce` hook integrated into search inputs to prevent redundant network round-trips. |
| **`HttpInterceptor`** | `apiClient.ts` centralized pipeline with configurable artificial latency and error simulation. |
| **Smart vs. Presentational** | Page containers (`DashboardView`, `AccountListView`) orchestrate state; presentational components (`StatCard`, `Badges`, `Pagination`) receive props. |
| **Route Parameters (`/accounts/:id`)** | Hash-synchronized routing (`#/accounts/:id`, `#/accounts/:id/edit`) with back/forward history support. |

---

## ⚡ 5. Setup and Execution Instructions

### Prerequisites
- Node.js version 18.0.0 or higher
- npm 9.0.0 or higher

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Launch in Development Mode
```bash
npm run dev
```
The server will start on port `3000` with both Express API routes and Vite live development.

### Step 3: Production Build & Startup
```bash
npm run build
npm start
```

---

## 🌐 6. REST API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Retrieves aggregate metrics, charts distribution, and recent transactions. |
| `GET` | `/api/accounts` | Paginated, filtered, and sorted account directory (`search`, `accountType`, `status`, `sortBy`, `sortDirection`, `page`, `limit`). |
| `GET` | `/api/accounts/:id` | Detailed account profile with full transaction history. |
| `POST` | `/api/accounts` | Creates a new account and logs initial deposit if balance > 0. |
| `PUT` | `/api/accounts/:id` | Updates customer profile and syncs ledger names. |
| `DELETE` | `/api/accounts/:id` | Deletes account and purges associated ledger entries. |
| `GET` | `/api/transactions` | Paginated global transaction ledger with search and filters. |
| `POST` | `/api/transactions/deposit` | Executes deposit and updates account balance atomically. |
| `POST` | `/api/transactions/withdraw` | Executes withdrawal with overdraft and inactive account checks. |
| `POST` | `/api/chat` | Proxies multi-turn conversation with Google Gemini AI (`gemini-3.5-flash` / `gemini-3.1-pro-preview`). |
| `POST` | `/api/dev/reset` | Resets all mock data to the initial banking seed dataset. |

---

## 🛡️ 7. Business & Validation Rules Matrix

| Rule Identifier | Description | Enforced At |
| :--- | :--- | :--- |
| **BR-01: Unique Account Number** | Every account number must be unique across the banking database. | Client Form & Server Route |
| **BR-02: Non-Negative Initial Balance** | New accounts must open with ₹0.00 or a positive balance. | Client Form & Server Route |
| **BR-03: Overdraft Prohibition** | Withdrawals exceeding the current balance are rejected. | Modal & Server Ledger |
| **BR-04: Inactive Account Lockout** | Inactive accounts cannot post deposits or withdrawals. | Modal & Server Ledger |
| **BR-05: 10-Digit Mobile Format** | Phone number must be exactly 10 numeric digits. | Client Regex Validation |
| **BR-06: Strict Email Format** | Email must adhere to standard mailbox address formatting. | Client Regex Validation |
| **BR-07: Audit Trail Immutability** | Every balance mutation generates a unique reference number (`PWZ-DEP-XXXXX` / `PWZ-WDR-XXXXX`). | Server Transaction Ledger |

---

## 🏆 8. Technical Decisions & Trade-Offs

1. **Client-Side vs Server-Side Routing**: Implemented a URL hash-synchronized routing mechanism (`#/dashboard`, `#/accounts/:id`, `#/accounts/:id/edit`) allowing seamless in-browser transitions and deep linking without requiring server rewrite configuration.
2. **In-Memory Core with Live Seed Reset**: State is held in atomic server memory with a one-click Reset Data button in the developer toolbar, enabling easy testing of edge cases and validation rules.
3. **Debounced Search Execution**: Applied a 350ms debounce window on search inputs to optimize performance and prevent unnecessary API requests during rapid typing.
4. **Defensive API Interceptor**: The API client automatically catches network errors, status 500 simulations, and transforms them into user-friendly toast messages and empty states with retry options.
