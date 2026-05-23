const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  chooseRootFolder: () => ipcRenderer.invoke('choose-root-folder'),
  listClasseurs: (rootPath) => ipcRenderer.invoke('list-classeurs', rootPath),
  listImages: (classeurPath) => ipcRenderer.invoke('list-images', classeurPath),
  listImagesFlat: (dirPath) => ipcRenderer.invoke('list-images-flat', dirPath),
  readIndex: (classeurPath) => ipcRenderer.invoke('read-index', classeurPath),
  writeIndex: (classeurPath, data) => ipcRenderer.invoke('write-index', classeurPath, data),
  renameFile: (oldPath, newName) => ipcRenderer.invoke('rename-file', oldPath, newName),
  renameFolder: (folderPath, newName) => ipcRenderer.invoke('rename-folder', folderPath, newName),
  moveFile: (srcPath, destDir) => ipcRenderer.invoke('move-file', srcPath, destDir),
  readImage: (filePath) => ipcRenderer.invoke('read-image', filePath),
  revealFile: (filePath) => ipcRenderer.invoke('reveal-file', filePath),
  loadSettings: () => ipcRenderer.invoke('load-settings'),
  saveSettings: (data) => ipcRenderer.invoke('save-settings', data),
  rotateImage: (filePath, degrees) => ipcRenderer.invoke('rotate-image', filePath, degrees),
  moveFolder: (srcPath, destDir) => ipcRenderer.invoke('move-folder', srcPath, destDir),
  createFolder: (parentPath, folderName) => ipcRenderer.invoke('create-folder', parentPath, folderName),
  trashItem: (itemPath) => ipcRenderer.invoke('trash-item', itemPath),
});
