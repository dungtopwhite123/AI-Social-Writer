const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    title: 'AI Social Writer',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile('index.html');
  
  // Ẩn menu mặc định để giống phần mềm chuyên nghiệp
  mainWindow.setMenuBarVisibility(false);

  // Khởi động kiểm tra bản cập nhật
  autoUpdater.checkForUpdatesAndNotify();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ==========================================================
// CÁC SỰ KIỆN AUTO UPDATER
// ==========================================================
autoUpdater.on('update-available', (info) => {
  mainWindow.webContents.send('update_available', info);
});

autoUpdater.on('update-downloaded', (info) => {
  mainWindow.webContents.send('update_downloaded', info);
});

autoUpdater.on('download-progress', (progressObj) => {
  mainWindow.webContents.send('download_progress', progressObj);
});

// Lắng nghe lệnh từ giao diện để khởi động lại máy sau khi tải xong
ipcMain.on('restart_app', () => {
  autoUpdater.quitAndInstall();
});
