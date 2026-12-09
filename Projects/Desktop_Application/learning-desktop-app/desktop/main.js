import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1100,
    height: 700,
    minWidth: 1100,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    }
  });

  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  // Security: Block unexpected external navigation
  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    try {
      const parsedUrl = new URL(navigationUrl);
      
      // Allowed URL policies
      const isLocalhost = parsedUrl.hostname === 'localhost';
      const isYoutubeEmbed = parsedUrl.hostname === 'www.youtube.com' && parsedUrl.pathname.startsWith('/embed/');
      
      if (isDev && isLocalhost) return;
      if (isYoutubeEmbed) return;
      
      // Block all other navigation
      console.warn('Blocked external navigation to:', navigationUrl);
      event.preventDefault();
    } catch (e) {
      // If URL parsing fails, block by default
      event.preventDefault();
    }
  });

  // Security: Block all new window creation (no popups)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    console.warn('Blocked new window creation for:', url);
    return { action: 'deny' };
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
