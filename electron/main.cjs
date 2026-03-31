const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");

const isDev = !app.isPackaged;
const dbPath = path.join(app.getPath("userData"), "database.json");
const imagesDir = path.join(app.getPath("userData"), "images");

// Ensure images directory exists
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Database functions
function initDatabase() {
  if (!fs.existsSync(dbPath)) {
    const initialData = {
      users: [
        {
          id: 1,
          name: "Administrator",
          username: "admin",
          password: "admin",
          role: "admin",
        },
        {
          id: 2,
          name: "Cashier",
          username: "cashier",
          password: "cashier123",
          role: "cashier",
        },
      ],
      products: [],
      variants: [],
      transactions: [],
      transaction_items: [],
      settings: {
        storeName: "POS SYSTEM",
        storeAddress: "Offline Store",
        storePhone: "",
        receiptFooter: "Thank you for shopping!",
      },
    };
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2));
  }
}

function readDatabase() {
  try {
    const data = fs.readFileSync(dbPath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database:", error);
    return {
      users: [],
      products: [],
      variants: [],
      transactions: [],
      transaction_items: [],
      settings: {},
    };
  }
}

function writeDatabase(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error("Error writing database:", error);
    return false;
  }
}

// IPC Handlers

// Login handler
ipcMain.handle("login", (event, { username, password }) => {
  const db = readDatabase();
  const user = db.users.find(
    (u) => u.username === username && u.password === password,
  );

  if (user) {
    const { password, ...userWithoutPassword } = user;
    return { success: true, user: userWithoutPassword };
  }

  return { success: false, message: "Invalid username or password" };
});

// Get all data
ipcMain.handle("db:getAll", () => {
  const db = readDatabase();
  const usersWithoutPasswords = db.users.map((u) => {
    const { password, ...rest } = u;
    return rest;
  });
  return { ...db, users: usersWithoutPasswords };
});

// Get settings
ipcMain.handle("settings:get", () => {
  const db = readDatabase();
  return (
    db.settings || {
      storeName: "POS SYSTEM",
      storeAddress: "Offline Store",
      storePhone: "",
      receiptFooter: "Thank you for shopping!",
    }
  );
});

// Update settings
ipcMain.handle("settings:update", (event, settings) => {
  const db = readDatabase();
  db.settings = { ...db.settings, ...settings };
  writeDatabase(db);
  return db.settings;
});

// Delete all data (keep users and settings)
ipcMain.handle("db:deleteAll", () => {
  const db = readDatabase();
  db.products = [];
  db.variants = [];
  db.transactions = [];
  db.transaction_items = [];
  writeDatabase(db);
  return { success: true };
});

// Delete transaction and restore stock
ipcMain.handle("db:deleteTransaction", (event, transactionId) => {
  const db = readDatabase();

  // Find transaction items
  const items = db.transaction_items.filter(
    (item) => item.transaction_id === transactionId,
  );

  // Restore stock
  items.forEach((item) => {
    const variant = db.variants.find((v) => v.id === item.variant_id);
    if (variant) {
      variant.stock += item.quantity;
    }
  });

  // Delete transaction and items
  db.transactions = db.transactions.filter((t) => t.id !== transactionId);
  db.transaction_items = db.transaction_items.filter(
    (item) => item.transaction_id !== transactionId,
  );

  writeDatabase(db);
  return { success: true, restoredItems: items };
});

// Get users (admin only)
ipcMain.handle("db:getUsers", () => {
  const db = readDatabase();
  return db.users.map((u) => {
    const { password, ...rest } = u;
    return rest;
  });
});

// Add user
ipcMain.handle("db:addUser", (event, user) => {
  const db = readDatabase();
  const newUser = { ...user, id: Date.now() };
  db.users.push(newUser);
  writeDatabase(db);
  const { password, ...userWithoutPassword } = newUser;
  return userWithoutPassword;
});

// Update user
ipcMain.handle("db:updateUser", (event, user) => {
  const db = readDatabase();
  const index = db.users.findIndex((u) => u.id === user.id);
  if (index !== -1) {
    if (!user.password) {
      user.password = db.users[index].password;
    }
    db.users[index] = user;
    writeDatabase(db);
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  return null;
});

// Delete user
ipcMain.handle("db:deleteUser", (event, userId) => {
  const db = readDatabase();
  db.users = db.users.filter((u) => u.id !== userId);
  writeDatabase(db);
  return true;
});

// Get products
ipcMain.handle("db:getProducts", () => {
  const db = readDatabase();
  return { products: db.products, variants: db.variants };
});

// Add product
ipcMain.handle("db:addProduct", (event, { product, variants }) => {
  const db = readDatabase();
  const newProduct = { ...product, id: Date.now() };
  db.products.push(newProduct);

  const newVariants = variants.map((v) => ({
    ...v,
    id: Date.now() + Math.random(),
    product_id: newProduct.id,
  }));
  db.variants.push(...newVariants);

  writeDatabase(db);
  return { product: newProduct, variants: newVariants };
});

// Update product
ipcMain.handle("db:updateProduct", (event, { product, variants }) => {
  const db = readDatabase();
  const index = db.products.findIndex((p) => p.id === product.id);
  if (index !== -1) {
    db.products[index] = product;
    db.variants = db.variants.filter((v) => v.product_id !== product.id);
    db.variants.push(...variants);
    writeDatabase(db);
    return { product, variants };
  }
  return null;
});

// Delete product
ipcMain.handle("db:deleteProduct", (event, productId) => {
  const db = readDatabase();
  db.products = db.products.filter((p) => p.id !== productId);
  db.variants = db.variants.filter((v) => v.product_id !== productId);
  writeDatabase(db);
  return true;
});

// Add transaction
ipcMain.handle("db:addTransaction", (event, { transaction, items }) => {
  const db = readDatabase();
  const newTransaction = { ...transaction, id: Date.now() };
  db.transactions.push(newTransaction);

  const newItems = items.map((item) => ({
    ...item,
    id: Date.now() + Math.random(),
    transaction_id: newTransaction.id,
  }));
  db.transaction_items.push(...newItems);

  // Update stock
  newItems.forEach((item) => {
    const variant = db.variants.find((v) => v.id === item.variant_id);
    if (variant) {
      variant.stock -= item.quantity;
    }
  });

  writeDatabase(db);
  return { transaction: newTransaction, items: newItems };
});

// Get transactions
ipcMain.handle("db:getTransactions", () => {
  const db = readDatabase();
  return { transactions: db.transactions, items: db.transaction_items };
});

// Backup database
ipcMain.handle("db:backup", async () => {
  const result = await dialog.showSaveDialog({
    defaultPath: `pos-backup-${new Date().toISOString().split("T")[0]}.json`,
    filters: [{ name: "JSON Files", extensions: ["json"] }],
  });

  if (!result.canceled) {
    const db = readDatabase();
    fs.writeFileSync(result.filePath, JSON.stringify(db, null, 2));
    return { success: true, path: result.filePath };
  }
  return { success: false };
});

// Restore database
ipcMain.handle("db:restore", async () => {
  const result = await dialog.showOpenDialog({
    filters: [{ name: "JSON Files", extensions: ["json"] }],
    properties: ["openFile"],
  });

  if (!result.canceled && result.filePaths.length > 0) {
    try {
      const data = fs.readFileSync(result.filePaths[0], "utf8");
      const parsed = JSON.parse(data);
      writeDatabase(parsed);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  return { success: false };
});

// Save image
ipcMain.handle("image:save", async (event, { fileName, buffer }) => {
  try {
    const imagePath = path.join(imagesDir, fileName);
    fs.writeFileSync(imagePath, Buffer.from(buffer));
    return { success: true, path: imagePath };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Export Excel
ipcMain.handle("export:excel", async (event, { buffer, fileName }) => {
  const result = await dialog.showSaveDialog({
    defaultPath: fileName,
    filters: [{ name: "Excel Files", extensions: ["xlsx"] }],
  });

  if (!result.canceled) {
    fs.writeFileSync(result.filePath, Buffer.from(buffer));
    return { success: true, path: result.filePath };
  }
  return { success: false };
});

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    center: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    titleBarStyle: "default",
  });

  ipcMain.handle("print-receipt", async (event, html) => {
    try {
      const win = new BrowserWindow({
        show: false,
      });

      // Load HTML receipt
      await win.loadURL(
        `data:text/html;charset=utf-8,${encodeURIComponent(html)}`,
      );

      // Tunggu render
      await new Promise((resolve) => setTimeout(resolve, 500));

      win.webContents.print({
        silent: true, // 🔥 auto print tanpa dialog
        printBackground: true,
        deviceName: "", // kosong = default printer
      });

      win.webContents.print({}, (success, errorType) => {
        if (success) {
          console.log("PRINT SUCCESS");
        } else {
          console.log("PRINT FAILED", errorType);
        }
      });

      win.close();

      return { success: true };
    } catch (error) {
      console.error("❌ Gagal print:", error);
      return { success: false };
    }
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow.maximize();
    mainWindow.show();
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

app.whenReady().then(() => {
  initDatabase();
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
