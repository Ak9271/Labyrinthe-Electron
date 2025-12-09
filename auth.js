const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const dbPath = path.join(__dirname, 'users.db');
const db = new sqlite3.Database(dbPath);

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

window.addEventListener('DOMContentLoaded', () => {
    const BoutonInscription = document.getElementById('BoutonInscription');
    const message = document.getElementById('message');

    BoutonInscription.addEventListener('click', () => {
        console.log("Bouton cliqué");
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        const confirmation = document.getElementById('confirmPassword').value.trim();

        if (!username || !password || !confirmation) {
            message.textContent = "Veuillez remplir tous les champs.";
            message.style.color = "red";
            return;
        }

        if (password !== confirmation) {
            message.textContent = "Les mots de passe ne correspondent pas.";
            message.style.color = "red";
            return;
        }

        bcrypt.hash(password, 10, (err, hash) => {
            if (err) {
                message.textContent = "Erreur lors du chiffrement du mot de passe.";
                message.style.color = "red";
                return; 
            }

            db.run(
                `INSERT INTO users (username, password) VALUES (?, ?)`,
                [username, hash],
                function(err) {
                    if (err) {
                        message.textContent = "Nom d'utilisateur déjà utilisé.";
                        message.style.color = "red";
                    } else {
                        localStorage.setItem('username', username);
                        message.textContent = "Inscription réussie !";
                        message.style.color = "green";
                        setTimeout(() => {
                            window.location.href = "index.html";
                        }, 1000);
                    }
                }
            );
        });
    });
});