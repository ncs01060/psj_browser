import { app, shell, BrowserWindow, ipcMain, Menu, BrowserView } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
const { autoUpdater } = require('electron-updater')
const log = require('electron-log')

let mainWindow: BrowserWindow
let memoView: BrowserView | null = null

function createWindow(): void {
  // mainWindow
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      webviewTag: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // 외부 링크는 브라우저로
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })
}

autoUpdater.on('checking-for-update', () => {
  log.info('업데이트 확인 중...')
})
autoUpdater.on('update-available', (info) => {
  log.info('업데이트가 가능합니다.')
})
autoUpdater.on('update-not-available', (info) => {
  log.info('현재 최신버전입니다.')
})
autoUpdater.on('error', (err) => {
  log.info('에러가 발생하였습니다. 에러내용 : ' + err)
})
autoUpdater.on('download-progress', (progressObj) => {
  let log_message = '다운로드 속도: ' + progressObj.bytesPerSecond
  log_message = log_message + ' - 현재 ' + progressObj.percent + '%'
  log_message = log_message + ' (' + progressObj.transferred + '/' + progressObj.total + ')'
  log.info(log_message)
})
autoUpdater.on('update-downloaded', (info) => {
  log.info('업데이트가 완료되었습니다.')
})

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.on('ping', () => console.log('pong'))
  ipcMain.on('stop', () => {
    app.quit()
  })
  ipcMain.on('mini', () => {
    mainWindow?.minimize()
  })
  ipcMain.on('maximize', () => {
    mainWindow?.maximize()
  })

  createWindow()

  autoUpdater.checkForUpdates()

  // 메뉴 정의
  const template = [
    {
      label: 'Menu',
      submenu: [
        {
          label: 'Toggle Memo',
          accelerator: 'CmdOrCtrl+Shift+N',
          click: () => {
            if (!memoView) {
              memoView = new BrowserView({
                webPreferences: {
                  preload: join(__dirname, '../preload/index.js'),
                  sandbox: false
                }
              })
              mainWindow.setBrowserView(memoView)

              const [width, height] = mainWindow.getSize()
              memoView.setBounds({
                x: Math.floor(width * 0.7), // 오른쪽 30% 영역
                y: 0,
                width: Math.floor(width * 0.3),
                height
              })
              memoView.setAutoResize({ width: true, height: true })

              if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
                memoView.webContents.loadURL(process.env['ELECTRON_RENDERER_URL'] + '/child.html')
              } else {
                memoView.webContents.loadFile(join(__dirname, '../renderer/child.html'))
              }
            } else {
              mainWindow.removeBrowserView(memoView)
              memoView = null
            }
          }
        }
      ]
    },
    {
      label: 'File',
      submenu: [
        {
          label: 'New Tab',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.webContents.send('open-tab', 'https://www.google.com')
          }
        }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
