const {app,BrowserWindow,shell}=require('electron');const path=require('path');
function create(){const win=new BrowserWindow({width:1280,height:820,minWidth:820,minHeight:560,title:'ReadHarbor',icon:path.join(__dirname,'..','assets','icon-512.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});
win.loadFile(path.join(__dirname,'..','index.html'));
win.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return{action:'deny'};});}
app.whenReady().then(create);app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)create();});
