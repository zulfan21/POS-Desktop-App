const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Login
  login: (credentials) => ipcRenderer.invoke('login', credentials),
  
  // Settings
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (settings) => ipcRenderer.invoke('settings:update', settings),
  },
  
  // Database operations
  db: {
    getAll: () => ipcRenderer.invoke('db:getAll'),
    deleteAll: () => ipcRenderer.invoke('db:deleteAll'),
    deleteTransaction: (transactionId) => ipcRenderer.invoke('db:deleteTransaction', transactionId),
    getUsers: () => ipcRenderer.invoke('db:getUsers'),
    addUser: (user) => ipcRenderer.invoke('db:addUser', user),
    updateUser: (user) => ipcRenderer.invoke('db:updateUser', user),
    deleteUser: (userId) => ipcRenderer.invoke('db:deleteUser', userId),
    getProducts: () => ipcRenderer.invoke('db:getProducts'),
    addProduct: (data) => ipcRenderer.invoke('db:addProduct', data),
    updateProduct: (data) => ipcRenderer.invoke('db:updateProduct', data),
    deleteProduct: (productId) => ipcRenderer.invoke('db:deleteProduct', productId),
    addTransaction: (data) => ipcRenderer.invoke('db:addTransaction', data),
    getTransactions: () => ipcRenderer.invoke('db:getTransactions'),
    backup: () => ipcRenderer.invoke('db:backup'),
    restore: () => ipcRenderer.invoke('db:restore'),
  },
  
  // Image operations
  image: {
    save: (data) => ipcRenderer.invoke('image:save', data),
  },
  
  // Export operations
  export: {
    excel: (data) => ipcRenderer.invoke('export:excel', data),
  },

  printReceipt: (html) => ipcRenderer.invoke('print-receipt', html),
});
