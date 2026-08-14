const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ipc", {
  pickPosition: () => ipcRenderer.invoke("positioning"),
  singleStart: (data) => ipcRenderer.invoke("single:start", data),
  multiStart: (data) => ipcRenderer.invoke("multi:start", data),
  stop: () => ipcRenderer.invoke("stop"),

  onRequestStart: (callback) => {
    const handler = () => callback()
    ipcRenderer.on("request-start", handler)
    return () => ipcRenderer.removeListener("request-start", handler)
  },

  onPicked: (callback) =>
    ipcRenderer.on("positioning", (e, positionX, positionY) =>
      callback(positionX, positionY),
    ),
});
