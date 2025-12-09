const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const dbPath = path.join(__dirname, 'users.db');
const db = new sqlite3.Database(dbPath);

window.addEventListener('DOMContentLoaded', () => {
    const BoutonConnexion = document.getElementById('BoutonConnexionPage');
    const message = document.getElementById('message');


    BoutonConnexion.addEventListener('click', () => {
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!username || !password) {
            message.textContent = "Veuillez remplir tous les champs.";
            message.style.color = "red";
            return;
        }

        db.get(
            `SELECT * FROM users WHERE username = ?`,
            [username],
            (err, user) => {
                if (err) {
                    message.textContent = "Erreur lors de la connexion.";
                    message.style.color = "red";
                    return;
                }
                if (!user) {
                    message.textContent = "Nom d'utilisateur ou mot de passe incorrect.";
                    message.style.color = "red";
                    return;
                }
                bcrypt.compare(password, user.password, (err, res) => { //verif mdp hashé
                    if (res) {
                        localStorage.setItem('username', username);
                        message.textContent = "Connexion réussie !";
                        message.style.color = "green";
                        setTimeout(() => {
                            window.location.href = "index.html";
                        }, 1000);
                    } else {
                        message.textContent = "Nom d'utilisateur ou mot de passe incorrect.";
                        message.style.color = "red";
                    }
                }); 
            }
        );
    });
});