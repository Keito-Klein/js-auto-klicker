import { app, BrowserWindow, ipcMain, globalShortcut } from "electron";
import { uIOhook, UiohookKey } from "uiohook-napi";
import { mouse, straightTo, Point, Button, sleep } from "@nut-tree-fork/nut-js";
import path from "path";
import { fileURLToPath } from "url";
import process from "process";

let mainWindow;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const appIcon = path.join(__dirname, "build", "icon.ico");
const isDev = !app.isPackaged;
let isRunning = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    resizable: true,
    maximizable: true,
    fullscreenable: false,
    minimizable: true,
    autoHideMenuBar: !isDev,
    icon: appIcon,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(path.join(__dirname, "dist", "index.html"));
  }

  globalShortcut.register("F9", () => {
    if (!isRunning) return;
    //console.log("Stop auto-clicker...");
    isRunning = false;
  });
  globalHook();
}

function globalHook() {
  uIOhook.on("keydown", (e) => {
    if (e.keycode === UiohookKey.F9) {
      if (!isRunning) return;
      //console.log("Stop auto-clicker...");
      isRunning = false;
    }
    if (e.keycode === UiohookKey.F8) {
      if (isRunning) return;
      //console.log("Starting auto clicker...");
      mainWindow.webContents.send("request-start");
    }
  });
  uIOhook.start();
}

app.whenReady().then(createWindow);

async function getMouseSpeed(data) {
  const currentPosition = await mouse.getPosition();
  const distance = Math.sqrt(
    Math.pow(currentPosition.x - data.position.x, 2) +
      Math.pow(currentPosition.y - data.position.y, 2),
  );
  if (distance === 0) {
    return 4000;
  }
  const mouseSpeed = Math.round((distance / data.delay) * 10000);
  return mouseSpeed;
}

ipcMain.handle("positioning", async (ipcEvent) => {
  const onMouseDown = (event) => {
    const positionX = event.x;
    const positionY = event.y;
    if (!ipcEvent.sender.isDestroyed()) {
      ipcEvent.sender.send("positioning", positionX, positionY);
    }
    uIOhook.off("mousedown", onMouseDown);
  };
  uIOhook.on("mousedown", onMouseDown);
});

ipcMain.handle("single:start", async (event, data) => {
  if (isRunning) return;
  isRunning = true;
  if (data.loopType === "infinity") {
    while (isRunning) {
      mouse.config.mouseSpeed = await getMouseSpeed(data);
      await mouse.move(straightTo(new Point(data.position.x, data.position.y)));
      data.clickType === "left"
      ? await mouse.click(Button.LEFT)
      : await mouse.click(Button.RIGHT);
      await sleep(data.delay);
    }
  } else if (data.loopType === "cycle") {
    for (let i = 0; i < data.cycle; i++) {
      if (!isRunning) break;
      mouse.config.mouseSpeed = await getMouseSpeed(data);
      await mouse.move(straightTo(new Point(data.position.x, data.position.y)));
      data.clickType === "left"
      ? await mouse.click(Button.LEFT)
      : await mouse.click(Button.RIGHT);
      await sleep(data.delay);
    }
    isRunning = false;
  } else if (data.loopType === "timer") {
    const timer = setInterval(async () => {
      if (!isRunning) {
        clearInterval(timer);
        return;
      }
      mouse.config.mouseSpeed = await getMouseSpeed(data);
      await mouse.move(straightTo(new Point(data.position.x, data.position.y)));
      data.clickType === "left"
        ? await mouse.click(Button.LEFT)
        : await mouse.click(Button.RIGHT);
    }, data.delay);
    setTimeout(
      () => {
        isRunning = false;
      },
      data.timer.hour * 3600000 +
        data.timer.minute * 60000 +
        data.timer.second * 1000,
    );
  }
});

ipcMain.handle("multi:start", async (event, data) => {
  isRunning = true;
  
  if (data.loopType === "infinity") {
    while (isRunning) {
      for (const record of data.records) {
        if (!isRunning) break;
        console.log(record.clickType);
        mouse.config.mouseSpeed = await getMouseSpeed(record);
        await mouse.move(
          straightTo(new Point(record.position.x, record.position.y)),
        );
        record.clickType === "left"
        ? await mouse.click(Button.LEFT)
        : await mouse.click(Button.RIGHT);
        await sleep(record.delay);
      }
    }
  } else if (data.loopType === "cycle") {
    for (let i = 0; i < data.cycle; i++) {
      if (!isRunning) break;
      for (const record of data.records) {
        if (!isRunning) break;
        mouse.config.mouseSpeed = await getMouseSpeed(record);
        await mouse.move(
          straightTo(new Point(record.position.x, record.position.y)),
        );
        record.clickType === "left"
        ? await mouse.click(Button.LEFT)
        : await mouse.click(Button.RIGHT);
        await sleep(record.delay);
      }
    }
  } else if (data.loopType === "timer") {
    const totalDuration =
      data.timer.hour * 3600000 +
      data.timer.minute * 60000 +
      data.timer.second * 1000;

    if (totalDuration <= 0) {
      isRunning = false;
      return;
    }

    const endTime = Date.now() + totalDuration;

    while (isRunning && Date.now() < endTime) {
      for (const record of data.records) {
        if (!isRunning || Date.now() >= endTime) break;
        mouse.config.mouseSpeed = await getMouseSpeed(record);
        await mouse.move(
          straightTo(new Point(record.position.x, record.position.y)),
        );
        record.clickType === "left"
        ? await mouse.click(Button.LEFT)
        : await mouse.click(Button.RIGHT);
        await sleep(record.delay);
      }
    }

    isRunning = false;
  }
});

ipcMain.handle("stop", async () => {
  isRunning = false;
});

app.on("will-quit", () => {
  globalShortcut.unregisterAll();
  isRunning = false;
  uIOhook.stop();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
