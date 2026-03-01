const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    saveAnswers: (answers) => ipcRenderer.invoke('save-answers', answers),
    showConfirm: (message) => ipcRenderer.invoke('show-confirm', message),
    showAlert: (message) => ipcRenderer.invoke('show-alert', message),
});
