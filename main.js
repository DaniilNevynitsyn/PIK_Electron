const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
    const win = new BrowserWindow({
        width: 600,
        height: 700,
        title: "Форма опитування",
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    win.loadFile('index.html');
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

// IPC Handler to save answers to CSV
ipcMain.handle('save-answers', async (event, answers) => {
    try {
        const filePath = path.join(__dirname, 'answers.csv');
        const row = `${new Date().toISOString()};${answers.music};${answers.month};${answers.phrase}\n`;
        const fileExists = fs.existsSync(filePath);
        if (!fileExists) {
            await fs.promises.writeFile(filePath, '\uFEFF' + row, 'utf8');
        } else {
            await fs.promises.appendFile(filePath, row, 'utf8');
        }
        return { success: true };
    } catch (error) {
        console.error('Failed to save answers:', error);
        return { success: false, error: error.message };
    }
});

// IPC Handler for confirmation dialogs
ipcMain.handle('show-confirm', async (event, message) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    const { response } = await require('electron').dialog.showMessageBox(win, {
        type: 'question',
        buttons: ['Так', 'Ні'],
        defaultId: 0,
        title: 'Підтвердження',
        message: message,
    });
    return response === 0;
});

// IPC Handler for alert dialogs
ipcMain.handle('show-alert', async (event, message) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    await require('electron').dialog.showMessageBox(win, {
        type: 'info',
        buttons: ['OK'],
        title: 'Повідомлення',
        message: message,
    });
});
