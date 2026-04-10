const { app, BrowserWindow, globalShortcut, ipcMain, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 350,
        height: 450,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        },
        autoHideMenuBar: true,
        alwaysOnTop: true
    });

    mainWindow.loadFile('index.html');

    // Global shortcut to toggle recording (Ctrl+Shift+R)
    globalShortcut.register('CommandOrControl+Shift+R', () => {
        mainWindow.webContents.send('toggle-recording');
    });
}

app.whenReady().then(createWindow);

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});

// Handle text injection on Windows via Clipboard + Native VBScript
ipcMain.on('inject-text', (event, text) => {
    clipboard.writeText(text); // Copy text to clipboard
    mainWindow.hide(); // Hide app so focus returns to the user's active application

    // Use a lightweight Windows VBScript to trigger "Ctrl + V" 
    const vbsScript = `
        Set WshShell = WScript.CreateObject("WScript.Shell")
        WScript.Sleep 100
        WshShell.SendKeys "^v"
    `;
    const vbsPath = path.join(app.getPath('temp'), 'paste.vbs');
    fs.writeFileSync(vbsPath, vbsScript);
    
    // Execute the paste command, then bring the window back
    exec(`cscript //nologo "${vbsPath}"`, (error) => {
        if (error) console.error('Failed to inject text:', error);
        setTimeout(() => mainWindow.show(), 500);
    });
});