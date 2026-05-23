const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const Jimp = require('jimp');

const { autoUpdater } = require('electron-updater')

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    backgroundColor: '#0f0f0f',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('src/index.html');
}

app.whenReady().then(() => {
  createWindow();
  autoUpdater.checkForUpdatesAndNotify();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// ── Choisir dossier racine ────────────────────────────────────────────────────
ipcMain.handle('choose-root-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Choisir le dossier racine de vos classeurs'
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

// ── Lister les classeurs (sous-dossiers directs) ──────────────────────────────
ipcMain.handle('list-classeurs', async (_, rootPath) => {
  try {
    const entries = fs.readdirSync(rootPath, { withFileTypes: true });
    return entries
      .filter(e => e.isDirectory())
      .map(e => ({ name: e.name, path: path.join(rootPath, e.name) }));
  } catch { return []; }
});

// ── Lister les images d'un classeur ──────────────────────────────────────────
const IMAGE_EXTS = ['.jpg', '.jpeg', '.tif', '.tiff', '.png', '.bmp', '.gif'];

function scanImages(dir) {
  let results = [];
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const e of entries) {
      const fullPath = path.join(dir, e.name);
      if (e.isDirectory()) {
        results = results.concat(scanImages(fullPath));
      } else if (IMAGE_EXTS.includes(path.extname(e.name).toLowerCase())) {
        results.push(fullPath);
      }
    }
  } catch {}
  return results;
}

ipcMain.handle('list-images', async (_, classeurPath) => {
  return scanImages(classeurPath);
});

ipcMain.handle('list-images-flat', async (_, dirPath) => {
  try {
    return fs.readdirSync(dirPath, { withFileTypes: true })
      .filter(e => e.isFile() && IMAGE_EXTS.includes(path.extname(e.name).toLowerCase()))
      .map(e => path.join(dirPath, e.name));
  } catch { return []; }
});

// ── Lire index.json ───────────────────────────────────────────────────────────
ipcMain.handle('read-index', async (_, classeurPath) => {
  const indexPath = path.join(classeurPath, 'index.json');
  try {
    const raw = fs.readFileSync(indexPath, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
});

// ── Écrire index.json ─────────────────────────────────────────────────────────
ipcMain.handle('write-index', async (_, classeurPath, data) => {
  const indexPath = path.join(classeurPath, 'index.json');
  try {
    fs.writeFileSync(indexPath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch { return false; }
});

// ── Renommer un fichier ───────────────────────────────────────────────────────
ipcMain.handle('rename-file', async (_, oldPath, newName) => {
  try {
    const dir = path.dirname(oldPath);
    const ext = path.extname(oldPath);
    const newPath = path.join(dir, newName + ext);
    fs.renameSync(oldPath, newPath);
    return { success: true, newPath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── Déplacer un fichier ───────────────────────────────────────────────────────
ipcMain.handle('move-file', async (_, srcPath, destDir) => {
  try {
    const destPath = path.join(destDir, path.basename(srcPath));
    fs.renameSync(srcPath, destPath);
    return { success: true, destPath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── Déplacer un dossier ───────────────────────────────────────────────────────
ipcMain.handle('move-folder', async (_, srcPath, destDir) => {
  try {
    const newPath = path.join(destDir, path.basename(srcPath));
    fs.renameSync(srcPath, newPath);
    return { success: true, newPath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── Renommer un dossier ───────────────────────────────────────────────────────
ipcMain.handle('rename-folder', async (_, folderPath, newName) => {
  try {
    const parent = path.dirname(folderPath);
    const newPath = path.join(parent, newName);
    fs.renameSync(folderPath, newPath);
    return { success: true, newPath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── Lire image en base64 ──────────────────────────────────────────────────────
ipcMain.handle('read-image', async (_, filePath) => {
  try {
    const data = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase().replace('.', '');
    const mime = ext === 'jpg' || ext === 'jpeg' ? 'jpeg' : ext;
    return `data:image/${mime};base64,${data.toString('base64')}`;
  } catch { return null; }
});

// ── Ouvrir dans l'explorateur ─────────────────────────────────────────────────
ipcMain.handle('reveal-file', async (_, filePath) => {
  shell.showItemInFolder(filePath);
});

// ── Rotation d'image ──────────────────────────────────────────────────────────
ipcMain.handle('rotate-image', async (_, filePath, degrees) => {
  try {
    const image = await Jimp.read(filePath);
    image.rotate(degrees);
    if (image.getMIME() === Jimp.MIME_JPEG) image.quality(92);
    await image.writeAsync(filePath);
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── Créer un dossier ──────────────────────────────────────────────────────────
ipcMain.handle('create-folder', async (_, parentPath, folderName) => {
  try {
    const newPath = path.join(parentPath, folderName);
    fs.mkdirSync(newPath);
    return { success: true, path: newPath };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── Mettre à la corbeille ─────────────────────────────────────────────────────
ipcMain.handle('trash-item', async (_, itemPath) => {
  try {
    await shell.trashItem(itemPath);
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
});

// ── Persistance des préférences ───────────────────────────────────────────────
const settingsPath = path.join(app.getPath('userData'), 'settings.json');

ipcMain.handle('load-settings', () => {
  try {
    return JSON.parse(fs.readFileSync(settingsPath, 'utf-8'));
  } catch { return {}; }
});

ipcMain.handle('save-settings', (_, data) => {
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch { return false; }
});
