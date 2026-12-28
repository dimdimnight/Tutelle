const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('bureau', {
  enregistrer: (nom, data) => ipcRenderer.invoke('enregistrer', nom, data),
  maj: (action, valeur) => ipcRenderer.invoke('maj', action, valeur),
  outil: nom => ipcRenderer.invoke('outil', nom),
  pret: () => ipcRenderer.invoke('pret'),
  surMaj: f => { ipcRenderer.on('maj', (e, etat) => f(etat)); }
});
