const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
let mainWindow;
const initializeWindow = () => {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 600,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
        }
    })
    mainWindow.loadFile('index.html');
}

const isMac = process.platform === 'darwin'
const template = [
  // { role: 'appMenu' }
  ...(isMac
    ? [{
        label: app.name,
        submenu: [
          { role: 'about' },
          { type: 'separator' },
          { role: 'services' },
          { type: 'separator' },
          { role: 'hide' },
          { role: 'hideOthers' },
          { role: 'unhide' },
          { type: 'separator' },
          { role: 'quit' }
        ]
      }]
    : []),
  // { role: 'fileMenu' }
  {
    label: 'File',
    submenu: [
      {
        label: "Select File",
        click: async () => {
            const file = await selectFile()
            mainWindow.webContents.send('event-from-main-process', file)
        }
      },
      
    ]
  },
  {
    label: 'Window',
    submenu: [
        { 
            role: 'minimize', 
            click: () => {
                mainWindow.minimize()
            } 
        },

        {
            role: "reload"
        },

        {
            role: "toggleDevTools"
        },
    ]
  },
  {
    role: 'help',
    submenu: [
      {
        label: 'Learn More',
        click: async () => {
          const { shell } = require('electron')
          await shell.openExternal('https://electronjs.org')
        }
      }
    ]
  }
]

const menu = Menu.buildFromTemplate(template)
Menu.setApplicationMenu(menu)

const selectFile = async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile'],
        filters: [
            { extensions: ['jpg', 'png', 'gif', 'jpeg'] }
        ]
    });
    if (result.canceled) {
        return null;
    }
    return result.filePaths[0];
}


const delete_file = (filename) => {
    // Remove 'file://' prefix if present
    let filePath = filename.startsWith('file://') ? filename.replace('file://', '') : filename;
    // Remove leading slash if present (Windows paths)
    if (process.platform === 'win32' && filePath.startsWith('/')) {
        filePath = filePath.slice(1);
    }
    filePath = path.normalize(filePath);
    console.log("Deleting file:", filePath);
    fs.unlink(filePath, (err) => {
        console.log("err", err);
        if (!err) {
            mainWindow.webContents.send("file-deleted");
        }
    });
}

app.whenReady().then(() => {
    ipcMain.handle("open-file", async () => {
        return selectFile();
    });
    ipcMain.handle('show-context-menu', (event) => {
        const template = [
            {
                label: 'Select File',
                click: async () => {
                    const filePath = await selectFile();
                    if (filePath) {
                        event.sender.send('event-from-main-process', filePath);
                    }
                }
            },
            { type: 'separator' }
        ]
        const menu = Menu.buildFromTemplate(template)
        menu.popup({ window: BrowserWindow.fromWebContents(event.sender) })
    })

    ipcMain.handle("delete-file", (event, data) => {
        console.log("data", data);
        delete_file(data.filePath)
    }) 

    initializeWindow();
    console.log("Platform:", process.platform);
    app.on("window-all-closed", () => {
        if (process.platform !== "darwin") {
            app.quit();
        }
    });

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            initializeWindow();
        }
    });
})