const { contextBridge, ipcRenderer } = require('electron');

// Mở giao tiếp an toàn (Context Bridge) giữa phần giao diện trình duyệt và nhân phần mềm máy tính (Node.js)
contextBridge.exposeInMainWorld('electronAPI', {
    onUpdateAvailable: (callback) => ipcRenderer.on('update_available', (_event, value) => callback(value)),
    onUpdateDownloaded: (callback) => ipcRenderer.on('update_downloaded', (_event, value) => callback(value)),
    onDownloadProgress: (callback) => ipcRenderer.on('download_progress', (_event, value) => callback(value)),
    restartApp: () => ipcRenderer.send('restart_app')
});
