const imageInput = document.getElementById('select-file');

imageInput.addEventListener('click', async () => {
    const filePath = await window.electron.openFile();
    console.log("Selected file path:", filePath);
    document.querySelector("img").src = filePath ? filePath : '';
});

document.querySelector("img").addEventListener('auxclick', (event) => {
   window.electron.showContextMenu();
});
        

document.getElementById('delete-file').addEventListener('click', () => {
    window.electron.deleteFile(document.querySelector("img").src);
});