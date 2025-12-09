const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'users.db');
const db = new sqlite3.Database(dbPath);

window.addEventListener('DOMContentLoaded', () => {
    const username = localStorage.getItem('username');
    const listeDiv = document.getElementById('listeLabyrinthes');
    if (!username) {
        listeDiv.textContent = "Vous devez être connecté.";
        return;
    }

    db.get(`SELECT id FROM users WHERE username = ?`, [username], (err, row) => {
        if (err || !row) {
            listeDiv.textContent = "Utilisateur introuvable.";
            return;
        }
        const id_user = row.id;
        db.all(`SELECT id, labyrinthe FROM labyrinthe WHERE id_user = ?`, [id_user], (err, rows) => {
            if (err) {
                listeDiv.textContent = "Erreur lors de la récupération.";
                return;
            }
            if (rows.length === 0) {
                listeDiv.textContent = "Aucun labyrinthe enregistré.";
                return;
            }
            const ul = document.createElement('ul');
            rows.forEach(lab => {
                const li = document.createElement('li');
                li.textContent = `Labyrinthe #${lab.id}`;

                const showBouton = document.createElement('button');
                showBouton.textContent = "Afficher";
                showBouton.style.marginRight = "10px";
                showBouton.onclick = () => {
                    const canvas = document.getElementById('affichageLabyrinthe');
                    if (window.labyrintheAfficheId === lab.id && canvas.style.display !== "none") {
                        canvas.style.display = "none";
                        window.labyrintheAfficheId = null;
                        showBoutton.textContent = "Afficher";
                    } else {
                        const data = JSON.parse(lab.labyrinthe);
                        data.id = lab.id; //Comparer id a la suppression
                        afficherLabyrinthe(data);
                        showBouton.textContent = "Réduire";
                        document.querySelectorAll('#listeLabyrinthes button').forEach(btn => {
                            if (btn !== showBouton && btn.textContent === "Réduire") {
                                btn.textContent = "Afficher";
                            }
                        });
                    }
                };
                li.prepend(showBouton);

   
                const trash = document.createElement('span');
                trash.innerHTML = "🗑️";
                trash.title = "Supprimer";
                trash.style.cursor = "pointer";
                trash.style.float = "right";
                trash.onclick = () => {
                    if (confirm("Supprimer ce labyrinthe ?")) {
                        db.run(`DELETE FROM labyrinthe WHERE id = ?`, [lab.id], function(err) {
                            const msgDiv = document.getElementById('messageLab');
                            if (err) {
                                if (msgDiv) {
                                    msgDiv.textContent = "Erreur lors de la suppression .";
                                    msgDiv.style.color = "red";
                                    setTimeout(() => { msgDiv.textContent = ""; }, 2000);
                                }
                            } else {
                                li.remove();
                                if (msgDiv) {
                                    msgDiv.textContent = "Labyrinthe supprimé .";
                                    msgDiv.style.color = "green";
                                    setTimeout(() => { msgDiv.textContent = ""; }, 2000);
                                }
                                if (window.labyrintheAfficheId == lab.id) {
                                    document.getElementById('affichageLabyrinthe').style.display = "none";
                                }
                            }
                        });
                    }
                };
                li.appendChild(trash);
                ul.appendChild(li);
            });
            listeDiv.appendChild(ul);
        });
    });
});

function afficherLabyrinthe(dataLabyrinthe) {
    const canvas = document.getElementById('affichageLabyrinthe');
    const ctx = canvas.getContext('2d');
    canvas.style.display = "block";

    window.labyrintheAfficheId = dataLabyrinthe.id;

    const {grille, taille, debut, fin} = dataLabyrinthe;

    //Change la taille du lab selon la taille du cadre
    const tailleCaseX = canvas.width / taille;
    const tailleCaseY = canvas.height / taille;
    const tailleCase = Math.min(tailleCaseX, tailleCaseY);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const largeurLabyrinthe = tailleCase * taille;
    const hauteurLabyrinthe = tailleCase * taille;
    const allignerX = Math.floor((canvas.width - largeurLabyrinthe) / 2);
    const allignerY = Math.floor((canvas.height - hauteurLabyrinthe) / 2);

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#FFFFFF';
 
    for (let y = 0; y < taille; y++) {
        for (let x = 0; x < taille; x++) {
            if (grille[y][x] === 0) {
                ctx.fillRect(
                    allignerX + (x * tailleCase),
                    allignerY + (y * tailleCase),
                    tailleCase,
                    tailleCase
                );
            }
        }
    }

    if (debut) {
        ctx.fillStyle = 'green';
        ctx.fillRect(
            allignerX + (debut.x * tailleCase),
            allignerY + (debut.y * tailleCase),
            tailleCase,
            tailleCase
        );
    }

    if (fin) {
        ctx.fillStyle = 'red';
        ctx.fillRect(
            allignerX + (fin.x * tailleCase),
            allignerY + (fin.y * tailleCase),
            tailleCase,
            tailleCase
        );
    }
}