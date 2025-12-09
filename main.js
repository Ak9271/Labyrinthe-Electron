const {app, BrowserWindow} = require('electron');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'users.db');
const db = new sqlite3.Database(dbPath);

db.run("PRAGMA foreign_keys = ON"); //Respecter relations avec clés étrangères

//Créer db labyrinthe si n'existe pas
db.run(`CREATE TABLE IF NOT EXISTS labyrinthe (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    id_user INTEGER,
    labyrinthe TEXT,
    FOREIGN KEY(id_user) REFERENCES users(id) ON DELETE CASCADE
)`, (err) => {
    if (err) {
        console.log("Erreur création table labyrinthe :", err);
    } else {
        console.log("Table labyrinthe existe bien");
    }
}); 

db.run(`CREATE TABLE IF NOT EXISTS admin (
    id_admin INTEGER PRIMARY KEY AUTOINCREMENT,
    id INTEGER,
    active INTEGER DEFAULT 1,
    FOREIGN KEY(id) REFERENCES users(id)
)`, (err) => {
    if (err) {
        console.log("Erreur création table admin :", err);
    } else {
        console.log("Table admin existe bien");
    }
});

function createWindow() {
    const win = new BrowserWindow({
        width: 1000,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });
    win.loadFile('index.html');
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

//adapte pour les MAC
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
