const  {contextBridge, ipcRenderer /*works or renderer process */} = require('electron');

ipcRenderer.on('event-from-main-process', (event, filePath) => {
    if(filePath) {
        document.querySelector('img').src = filePath;
    }
});

ipcRenderer.on('file-deleted', (event) => {
    document.querySelector('img').src = ''; // Clear the image source when file is deleted
});

const renderer = {
     openFile: async (/** data */) => {
        // const file = await ipcRenderer.invoke("open-file", /** {data: []} */)
        return await ipcRenderer.invoke("open-file", /** {data: []} */)
    },

    showContextMenu:()=>{
        ipcRenderer.invoke("show-context-menu", /** {data: []} */);
    },
    deleteFile : (filePath) => {
        ipcRenderer.invoke("delete-file", {filePath});
    }
}

contextBridge.exposeInMainWorld('electron', renderer);

// contextBridge.exposeInMainWorld('electron', {
//     printHello: () => {
//         console.log("Hello from preload.js");
//     }
// })