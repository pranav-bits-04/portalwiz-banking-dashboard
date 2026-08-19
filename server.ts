import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

export interface BankAccount {
  id: string;
  customerName: string;
  accountNumber: string;
  accountType: "Savings" | "Current" | "Salary";
  branch: string;
  ifscCode: string;
  balance: number;
  initialBalance: number;
  email: string;
  mobile: string;
  status: "Active" | "Inactive";
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  accountNumber: string;
  customerName: string;
  type: "Deposit" | "Withdrawal";
  amount: number;
  balanceAfter: number;
  description: string;
  date: string;
  referenceNumber: string;
}

// Initial Seed Data
const INITIAL_ACCOUNTS: BankAccount[] = [
  {
    id: "acc_101",
    customerName: "Aarav Sharma",
    accountNumber: "10098452101",
    accountType: "Savings",
    branch: "Mumbai Corporate",
    ifscCode: "PWIZ0001001",
    balance: 145200.50,
    initialBalance: 50000,
    email: "aarav.sharma@example.com",
    mobile: "9820145678",
    status: "Active",
    createdAt: "2025-01-15T09:30:00.000Z",
    updatedAt: "2025-02-18T14:20:00.000Z",
  },
  {
    id: "acc_102",
    customerName: "Priya Sundaram",
    accountNumber: "10098452102",
    accountType: "Salary",
    branch: "Bangalore Tech Hub",
    ifscCode: "PWIZ0002002",
    balance: 89450.00,
    initialBalance: 25000,
    email: "priya.sundaram@techcorp.in",
    mobile: "9845012345",
    status: "Active",
    createdAt: "2025-01-20T11:15:00.000Z",
    updatedAt: "2025-02-17T16:45:00.000Z",
  },
  {
    id: "acc_103",
    customerName: "Apex Logistics Ltd",
    accountNumber: "10098452103",
    accountType: "Current",
    branch: "Delhi Financial Dist",
    ifscCode: "PWIZ0003003",
    balance: 540800.75,
    initialBalance: 200000,
    email: "finance@apexlogistics.com",
    mobile: "9811098765",
    status: "Active",
    createdAt: "2025-01-05T08:00:00.000Z",
    updatedAt: "2025-02-18T11:10:00.000Z",
  },
  {
    id: "acc_104",
    customerName: "Rohan Varma",
    accountNumber: "10098452104",
    accountType: "Savings",
    branch: "Pune City Center",
    ifscCode: "PWIZ0004004",
    balance: 12400.00,
    initialBalance: 15000,
    email: "rohan.varma@gmail.com",
    mobile: "9765432109",
    status: "Inactive",
    createdAt: "2024-11-12T10:00:00.000Z",
    updatedAt: "2025-01-10T12:00:00.000Z",
  },
  {
    id: "acc_105",
    customerName: "Ananya Iyer",
    accountNumber: "10098452105",
    accountType: "Salary",
    branch: "Hyderabad Cyberabad",
    ifscCode: "PWIZ0005005",
    balance: 168900.25,
    initialBalance: 30000,
    email: "ananya.iyer@cloudservices.io",
    mobile: "9988776655",
    status: "Active",
    createdAt: "2025-02-01T14:40:00.000Z",
    updatedAt: "2025-02-18T10:05:00.000Z",
  },
  {
    id: "acc_106",
    customerName: "Zenith Retail Ventures",
    accountNumber: "10098452106",
    accountType: "Current",
    branch: "Mumbai Corporate",
    ifscCode: "PWIZ0001001",
    balance: 312050.00,
    initialBalance: 100000,
    email: "accounts@zenithretail.in",
    mobile: "9820987654",
    status: "Active",
    createdAt: "2024-12-01T13:20:00.000Z",
    updatedAt: "2025-02-16T18:00:00.000Z",
  },
  {
    id: "acc_107",
    customerName: "Vikram Malhotra",
    accountNumber: "10098452107",
    accountType: "Savings",
    branch: "Delhi Financial Dist",
    ifscCode: "PWIZ0003003",
    balance: 45600.00,
    initialBalance: 10000,
    email: "vikram.m@outlook.com",
    mobile: "9810123456",
    status: "Inactive",
    createdAt: "2024-10-25T15:30:00.000Z",
    updatedAt: "2024-12-20T09:00:00.000Z",
  }
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx_901",
    accountId: "acc_101",
    accountNumber: "10098452101",
    customerName: "Aarav Sharma",
    type: "Deposit",
    amount: 50000,
    balanceAfter: 50000,
    description: "Initial Account Opening Deposit",
    date: "2025-01-15T09:30:00.000Z",
    referenceNumber: "PWZ-DEP-10001",
  },
  {
    id: "tx_902",
    accountId: "acc_101",
    accountNumber: "10098452101",
    customerName: "Aarav Sharma",
    type: "Deposit",
    amount: 100000,
    balanceAfter: 150000,
    description: "NEFT Credit from Horizon Tech Consulting",
    date: "2025-01-28T14:10:00.000Z",
    referenceNumber: "PWZ-DEP-10002",
  },
  {
    id: "tx_903",
    accountId: "acc_101",
    accountNumber: "10098452101",
    customerName: "Aarav Sharma",
    type: "Withdrawal",
    amount: 4799.50,
    balanceAfter: 145200.50,
    description: "Utility & Office Maintenance Payment",
    date: "2025-02-18T14:20:00.000Z",
    referenceNumber: "PWZ-WDR-10003",
  },
  {
    id: "tx_904",
    accountId: "acc_102",
    accountNumber: "10098452102",
    customerName: "Priya Sundaram",
    type: "Deposit",
    amount: 25000,
    balanceAfter: 25000,
    description: "Initial Salary Account Setup",
    date: "2025-01-20T11:15:00.000Z",
    referenceNumber: "PWZ-DEP-10004",
  },
  {
    id: "tx_905",
    accountId: "acc_102",
    accountNumber: "10098452102",
    customerName: "Priya Sundaram",
    type: "Deposit",
    amount: 75000,
    balanceAfter: 100000,
    description: "Monthly Corporate Payroll Credit - Jan",
    date: "2025-01-31T18:00:00.000Z",
    referenceNumber: "PWZ-DEP-10005",
  },
  {
    id: "tx_906",
    accountId: "acc_102",
    accountNumber: "10098452102",
    customerName: "Priya Sundaram",
    type: "Withdrawal",
    amount: 10550,
    balanceAfter: 89450.00,
    description: "Monthly Mutual Fund SIP Investment",
    date: "2025-02-17T16:45:00.000Z",
    referenceNumber: "PWZ-WDR-10006",
  },
  {
    id: "tx_907",
    accountId: "acc_103",
    accountNumber: "10098452103",
    customerName: "Apex Logistics Ltd",
    type: "Deposit",
    amount: 200000,
    balanceAfter: 200000,
    description: "Current Account Initial Capital",
    date: "2025-01-05T08:00:00.000Z",
    referenceNumber: "PWZ-DEP-10007",
  },
  {
    id: "tx_908",
    accountId: "acc_103",
    accountNumber: "10098452103",
    customerName: "Apex Logistics Ltd",
    type: "Deposit",
    amount: 400000,
    balanceAfter: 600000,
    description: "Freight Invoice Settlement - Q1",
    date: "2025-02-02T10:30:00.000Z",
    referenceNumber: "PWZ-DEP-10008",
  },
  {
    id: "tx_909",
    accountId: "acc_103",
    accountNumber: "10098452103",
    customerName: "Apex Logistics Ltd",
    type: "Withdrawal",
    amount: 59199.25,
    balanceAfter: 540800.75,
    description: "Fleet Fuel & Toll Charges Settlement",
    date: "2025-02-18T11:10:00.000Z",
    referenceNumber: "PWZ-WDR-10009",
  },
  {
    id: "tx_910",
    accountId: "acc_105",
    accountNumber: "10098452105",
    customerName: "Ananya Iyer",
    type: "Deposit",
    amount: 175000,
    balanceAfter: 205000,
    description: "Monthly Executive Compensation",
    date: "2025-02-01T14:40:00.000Z",
    referenceNumber: "PWZ-DEP-10010",
  },
  {
    id: "tx_911",
    accountId: "acc_105",
    accountNumber: "10098452105",
    customerName: "Ananya Iyer",
    type: "Withdrawal",
    amount: 36099.75,
    balanceAfter: 168900.25,
    description: "Home Loan EMI Auto-Debit",
    date: "2025-02-18T10:05:00.000Z",
    referenceNumber: "PWZ-WDR-10011",
  }
];

// In-Memory Database Store
let accounts: BankAccount[] = JSON.parse(JSON.stringify(INITIAL_ACCOUNTS));
let transactions: Transaction[] = JSON.parse(JSON.stringify(INITIAL_TRANSACTIONS));

// Lazy initialized Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Reset database endpoint
  app.post("/api/reset-data", (_req: Request, res: Response) => {
    accounts = JSON.parse(JSON.stringify(INITIAL_ACCOUNTS));
    transactions = JSON.parse(JSON.stringify(INITIAL_TRANSACTIONS));
    res.json({ message: "Database reset to factory demo state successfully." });
  });

  // Check unique account number endpoint
  app.get("/api/accounts/check-unique", (req: Request, res: Response) => {
    const { accountNumber, excludeId } = req.query;
    if (!accountNumber || typeof accountNumber !== "string") {
      res.status(400).json({ error: "accountNumber query parameter is required" });
      return;
    }
    const exists = accounts.some(
      (acc) => acc.accountNumber === accountNumber.trim() && acc.id !== excludeId
    );
    res.json({ isUnique: !exists });
  });

  // Dashboard Stats endpoint
  app.get("/api/dashboard/stats", (_req: Request, res: Response) => {
    const totalAccounts = accounts.length;
    const activeAccounts = accounts.filter((a) => a.status === "Active").length;
    const inactiveAccounts = accounts.filter((a) => a.status === "Inactive").length;
    const totalBalance = accounts.reduce((acc, a) => acc + a.balance, 0);
    const averageBalance = totalAccounts > 0 ? totalBalance / totalAccounts : 0;

    const types: ("Savings" | "Current" | "Salary")[] = ["Savings", "Current", "Salary"];
    const accountTypeBreakdown = types.map((type) => {
      const typeAccs = accounts.filter((a) => a.accountType === type);
      const count = typeAccs.length;
      const typeBalance = typeAccs.reduce((sum, a) => sum + a.balance, 0);
      const percentage = totalAccounts > 0 ? Math.round((count / totalAccounts) * 100) : 0;
      return {
        type,
        count,
        totalBalance: typeBalance,
        percentage,
      };
    });

    const recentTransactions = [...transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8);

    // Monthly volume breakdown
    const monthlyVolume = [
      { month: "Nov '24", deposits: 180000, withdrawals: 45000, netFlow: 135000 },
      { month: "Dec '24", deposits: 320000, withdrawals: 95000, netFlow: 225000 },
      { month: "Jan '25", deposits: 550000, withdrawals: 120000, netFlow: 430000 },
      { month: "Feb '25", deposits: 675000, withdrawals: 110649, netFlow: 564351 },
    ];

    res.json({
      totalAccounts,
      activeAccounts,
      inactiveAccounts,
      totalBalance,
      averageBalance,
      accountTypeBreakdown,
      recentTransactions,
      monthlyVolume,
    });
  });

  // GET Accounts (with search, filter, sort, pagination)
  app.get("/api/accounts", (req: Request, res: Response) => {
    let result = [...accounts];

    const { search, type, status, sortBy = "createdAt", sortOrder = "desc", page = "1", limit = "10" } = req.query;

    // Search filter
    if (search && typeof search === "string" && search.trim() !== "") {
      const query = search.trim().toLowerCase();
      result = result.filter(
        (a) =>
          a.customerName.toLowerCase().includes(query) ||
          a.accountNumber.toLowerCase().includes(query) ||
          a.branch.toLowerCase().includes(query) ||
          a.email.toLowerCase().includes(query) ||
          a.mobile.includes(query) ||
          a.ifscCode.toLowerCase().includes(query)
      );
    }

    // Type filter
    if (type && typeof type === "string" && type !== "All") {
      result = result.filter((a) => a.accountType === type);
    }

    // Status filter
    if (status && typeof status === "string" && status !== "All") {
      result = result.filter((a) => a.status === status);
    }

    // Sorting
    const sBy = typeof sortBy === "string" ? sortBy : "createdAt";
    const sOrder = sortOrder === "asc" ? 1 : -1;

    result.sort((a: any, b: any) => {
      let valA = a[sBy];
      let valB = b[sBy];

      if (typeof valA === "string") {
        return valA.localeCompare(valB) * sOrder;
      }
      if (typeof valA === "number") {
        return (valA - valB) * sOrder;
      }
      return 0;
    });

    // Pagination
    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit as string, 10) || 10);
    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / limitNum) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedItems = result.slice(startIndex, startIndex + limitNum);

    res.json({
      data: paginatedItems,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages,
      },
    });
  });

  // GET Single Account by ID
  app.get("/api/accounts/:id", (req: Request, res: Response) => {
    const account = accounts.find((a) => a.id === req.params.id);
    if (!account) {
      res.status(404).json({ error: `Bank Account with ID ${req.params.id} not found` });
      return;
    }

    const accountTransactions = transactions
      .filter((t) => t.accountId === account.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    res.json({
      ...account,
      transactions: accountTransactions,
    });
  });

  // POST Create Account
  app.post("/api/accounts", (req: Request, res: Response) => {
    const {
      customerName,
      accountNumber,
      accountType,
      branch,
      ifscCode,
      initialBalance,
      email,
      mobile,
      status = "Active",
    } = req.body;

    // Validation
    if (!customerName || customerName.trim().length < 3) {
      res.status(400).json({ error: "Customer Name is required and must be at least 3 characters" });
      return;
    }

    if (!accountNumber || accountNumber.trim().length < 6) {
      res.status(400).json({ error: "Valid Account Number is required (minimum 6 digits)" });
      return;
    }

    // Check unique account number
    const isDuplicate = accounts.some((a) => a.accountNumber === accountNumber.trim());
    if (isDuplicate) {
      res.status(409).json({ error: `Account Number '${accountNumber}' already exists in the system. Must be unique.` });
      return;
    }

    if (!["Savings", "Current", "Salary"].includes(accountType)) {
      res.status(400).json({ error: "Account Type must be Savings, Current, or Salary" });
      return;
    }

    if (!branch || branch.trim() === "") {
      res.status(400).json({ error: "Branch name is required" });
      return;
    }

    if (!ifscCode || ifscCode.trim().length < 8) {
      res.status(400).json({ error: "Valid IFSC Code is required" });
      return;
    }

    const numBalance = Number(initialBalance);
    if (isNaN(numBalance) || numBalance < 0) {
      res.status(400).json({ error: "Initial Balance must be 0 or greater" });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address format" });
      return;
    }

    const mobileRegex = /^[0-9]{10}$/;
    const cleanMobile = String(mobile || "").replace(/\D/g, "");
    if (!mobileRegex.test(cleanMobile)) {
      res.status(400).json({ error: "Mobile number must be a valid 10-digit number" });
      return;
    }

    const newId = `acc_${Date.now().toString(36)}`;
    const now = new Date().toISOString();

    const newAccount: BankAccount = {
      id: newId,
      customerName: customerName.trim(),
      accountNumber: accountNumber.trim(),
      accountType,
      branch: branch.trim(),
      ifscCode: ifscCode.trim().toUpperCase(),
      balance: numBalance,
      initialBalance: numBalance,
      email: email.trim().toLowerCase(),
      mobile: cleanMobile,
      status: status === "Inactive" ? "Inactive" : "Active",
      createdAt: now,
      updatedAt: now,
    };

    accounts.unshift(newAccount);

    // If initial balance > 0, log initial deposit transaction
    if (numBalance > 0) {
      const initTx: Transaction = {
        id: `tx_${Date.now().toString(36)}`,
        accountId: newAccount.id,
        accountNumber: newAccount.accountNumber,
        customerName: newAccount.customerName,
        type: "Deposit",
        amount: numBalance,
        balanceAfter: numBalance,
        description: "Initial Account Opening Balance",
        date: now,
        referenceNumber: `PWZ-INIT-${Math.floor(10000 + Math.random() * 90000)}`,
      };
      transactions.unshift(initTx);
    }

    res.status(201).json(newAccount);
  });

  // PUT Update Account
  app.put("/api/accounts/:id", (req: Request, res: Response) => {
    const index = accounts.findIndex((a) => a.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: `Account with ID ${req.params.id} not found` });
      return;
    }

    const current = accounts[index];
    const {
      customerName,
      accountNumber,
      accountType,
      branch,
      ifscCode,
      email,
      mobile,
      status,
    } = req.body;

    if (customerName && customerName.trim().length < 3) {
      res.status(400).json({ error: "Customer Name must be at least 3 characters" });
      return;
    }

    if (accountNumber && accountNumber.trim() !== current.accountNumber) {
      const isDuplicate = accounts.some((a) => a.accountNumber === accountNumber.trim() && a.id !== current.id);
      if (isDuplicate) {
        res.status(409).json({ error: `Account Number '${accountNumber}' already belongs to another account.` });
        return;
      }
    }

    if (accountType && !["Savings", "Current", "Salary"].includes(accountType)) {
      res.status(400).json({ error: "Invalid Account Type" });
      return;
    }

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        res.status(400).json({ error: "Invalid email format" });
        return;
      }
    }

    if (mobile) {
      const cleanMobile = String(mobile).replace(/\D/g, "");
      if (!/^[0-9]{10}$/.test(cleanMobile)) {
        res.status(400).json({ error: "Mobile number must be a valid 10-digit number" });
        return;
      }
    }

    const updatedAccount: BankAccount = {
      ...current,
      customerName: customerName ? customerName.trim() : current.customerName,
      accountNumber: accountNumber ? accountNumber.trim() : current.accountNumber,
      accountType: accountType || current.accountType,
      branch: branch ? branch.trim() : current.branch,
      ifscCode: ifscCode ? ifscCode.trim().toUpperCase() : current.ifscCode,
      email: email ? email.trim().toLowerCase() : current.email,
      mobile: mobile ? String(mobile).replace(/\D/g, "") : current.mobile,
      status: status !== undefined ? (status === "Inactive" ? "Inactive" : "Active") : current.status,
      updatedAt: new Date().toISOString(),
    };

    accounts[index] = updatedAccount;

    // Update customerName or accountNumber in transaction records
    transactions.forEach((tx) => {
      if (tx.accountId === updatedAccount.id) {
        tx.customerName = updatedAccount.customerName;
        tx.accountNumber = updatedAccount.accountNumber;
      }
    });

    res.json(updatedAccount);
  });

  // DELETE Account
  app.delete("/api/accounts/:id", (req: Request, res: Response) => {
    const index = accounts.findIndex((a) => a.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ error: `Account with ID ${req.params.id} not found` });
      return;
    }

    const removedAccount = accounts.splice(index, 1)[0];
    // Remove transactions
    transactions = transactions.filter((t) => t.accountId !== req.params.id);

    res.json({ message: `Account ${removedAccount.accountNumber} deleted successfully.`, deletedId: removedAccount.id });
  });

  // GET Transactions (Global or by accountId)
  app.get("/api/transactions", (req: Request, res: Response) => {
    let result = [...transactions];
    const { accountId, type, search, page = "1", limit = "15" } = req.query;

    if (accountId && typeof accountId === "string") {
      result = result.filter((t) => t.accountId === accountId);
    }

    if (type && typeof type === "string" && type !== "All") {
      result = result.filter((t) => t.type === type);
    }

    if (search && typeof search === "string" && search.trim() !== "") {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.customerName.toLowerCase().includes(q) ||
          t.accountNumber.includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.referenceNumber.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit as string, 10) || 15);
    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / limitNum) || 1;
    const startIndex = (pageNum - 1) * limitNum;
    const paginatedItems = result.slice(startIndex, startIndex + limitNum);

    res.json({
      data: paginatedItems,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages,
      },
    });
  });

  // POST Deposit
  app.post("/api/transactions/deposit", (req: Request, res: Response) => {
    const { accountId, amount, description } = req.body;

    const account = accounts.find((a) => a.id === accountId);
    if (!account) {
      res.status(404).json({ error: "Target bank account was not found" });
      return;
    }

    // Business rule: Inactive accounts cannot perform transactions
    if (account.status === "Inactive") {
      res.status(403).json({
        error: "Transaction Rejected: Account is currently Inactive. Inactive accounts cannot perform deposits.",
      });
      return;
    }

    const numAmount = Number(amount);
    // Business rule: Amount must be greater than 0
    if (isNaN(numAmount) || numAmount <= 0) {
      res.status(400).json({ error: "Deposit amount must be strictly greater than 0" });
      return;
    }

    // Update balance
    const newBalance = Math.round((account.balance + numAmount) * 100) / 100;
    account.balance = newBalance;
    account.updatedAt = new Date().toISOString();

    const now = new Date().toISOString();
    const newTx: Transaction = {
      id: `tx_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 5)}`,
      accountId: account.id,
      accountNumber: account.accountNumber,
      customerName: account.customerName,
      type: "Deposit",
      amount: numAmount,
      balanceAfter: newBalance,
      description: description?.trim() || "Cash / Electronic Deposit",
      date: now,
      referenceNumber: `PWZ-DEP-${Math.floor(100000 + Math.random() * 900000)}`,
    };

    transactions.unshift(newTx);

    res.json({
      success: true,
      transaction: newTx,
      updatedAccount: account,
    });
  });

  // POST Withdraw
  app.post("/api/transactions/withdraw", (req: Request, res: Response) => {
    const { accountId, amount, description } = req.body;

    const account = accounts.find((a) => a.id === accountId);
    if (!account) {
      res.status(404).json({ error: "Target bank account was not found" });
      return;
    }

    // Business rule: Inactive accounts cannot perform transactions
    if (account.status === "Inactive") {
      res.status(403).json({
        error: "Transaction Rejected: Account is currently Inactive. Inactive accounts cannot perform withdrawals.",
      });
      return;
    }

    const numAmount = Number(amount);
    // Business rule: Amount must be greater than 0
    if (isNaN(numAmount) || numAmount <= 0) {
      res.status(400).json({ error: "Withdrawal amount must be strictly greater than 0" });
      return;
    }

    // Business rule: Withdrawal cannot exceed current balance
    if (numAmount > account.balance) {
      res.status(400).json({
        error: `Insufficient Funds: Requested withdrawal of ₹${numAmount.toLocaleString()} exceeds current balance of ₹${account.balance.toLocaleString()}.`,
        currentBalance: account.balance,
      });
      return;
    }

    // Update balance
    const newBalance = Math.round((account.balance - numAmount) * 100) / 100;
    account.balance = newBalance;
    account.updatedAt = new Date().toISOString();

    const now = new Date().toISOString();
    const newTx: Transaction = {
      id: `tx_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 5)}`,
      accountId: account.id,
      accountNumber: account.accountNumber,
      customerName: account.customerName,
      type: "Withdrawal",
      amount: numAmount,
      balanceAfter: newBalance,
      description: description?.trim() || "Cash / ATM / Electronic Withdrawal",
      date: now,
      referenceNumber: `PWZ-WDR-${Math.floor(100000 + Math.random() * 900000)}`,
    };

    transactions.unshift(newTx);

    res.json({
      success: true,
      transaction: newTx,
      updatedAccount: account,
    });
  });

  // POST Gemini Chatbot endpoint
  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const { messages, selectedModel = "gemini-3.5-flash", useHighThinking = false } = req.body;

      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "Invalid messages payload" });
        return;
      }

      const ai = getGeminiClient();

      // System context summarizing bank stats and policy
      const totalBalance = accounts.reduce((acc, a) => acc + a.balance, 0);
      const bankContext = `
You are the PortalWiz Enterprise Banking Copilot & Financial Intelligence Advisor for PortalWiz Business Solutions.
Current Bank System Overview:
- Total Managed Accounts: ${accounts.length} (${accounts.filter((a) => a.status === "Active").length} Active, ${accounts.filter((a) => a.status === "Inactive").length} Inactive)
- Total Vault Balance: ₹${totalBalance.toLocaleString()}
- Supported Account Types: Savings, Current, Salary
- Active Branches: Mumbai Corporate, Bangalore Tech Hub, Delhi Financial Dist, Pune City Center, Hyderabad Cyberabad

Business Rules & Policies:
1. Withdrawals cannot exceed current balance (zero overdraft policy unless pre-approved corporate line).
2. Inactive accounts are blocked from performing deposits and withdrawals until KYC reactivation.
3. IFSC format is 4 letters + 0 + 6 alphanumeric (e.g. PWIZ0001001).
4. Provide structured, authoritative, professional, and clear banking insights, financial math, loan amortization calculations, account health assessments, and transaction risk reviews.
`;

      // Select model
      const modelName = useHighThinking ? "gemini-3.1-pro-preview" : (selectedModel || "gemini-3.5-flash");

      const geminiConfig: any = {
        systemInstruction: bankContext,
      };

      if (useHighThinking || modelName === "gemini-3.1-pro-preview") {
        geminiConfig.thinkingConfig = {
          thinkingLevel: ThinkingLevel.HIGH,
        };
      }

      // Convert messages to Gemini format
      // Note: we can use generateContent with the conversation history
      const formattedContents = messages.map((m: any) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text || m.content || "" }],
      }));

      const response = await ai.models.generateContent({
        model: modelName,
        contents: formattedContents,
        config: geminiConfig,
      });

      res.json({
        reply: response.text || "I was unable to generate a response. Please try again.",
        modelUsed: modelName,
      });
    } catch (error: any) {
      console.error("Gemini Chat API Error:", error);
      res.status(500).json({
        error: error.message || "Failed to communicate with AI Banking Advisor",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

 app.listen(PORT, "0.0.0.0", () => {
  console.log(`Enterprise Banking Server running on port ${PORT}`);
  console.log(`Local: http://localhost:${PORT}`);
});
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
