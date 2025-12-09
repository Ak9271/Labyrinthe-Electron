const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'users.db');
const db = new sqlite3.Database(dbPath);

window.addEventListener('DOMContentLoaded', () => {
    const liste = document.getElementById('listeUtilisateurs');
    const msg = document.getElementById('messageAdmin');
    const barreRecherche = document.getElementById('searchUser');
    const statDiv = document.getElementById('statsAdmin');
    let allUser = [];

    db.get(`SELECT COUNT(*) as nb FROM users`, [], (err, row) => {
        if (row) {
            statDiv.innerHTML = `<b style="color: white;">Nombre d'utilisateurs :</b> <span style="color: white;">${row.nb}</span>`;
        }
    });

    function afficheUser(users) {
        liste.innerHTML = "";
        users.forEach(user => {
            const li = document.createElement('li');
            li.textContent = user.username;
            li.style.cursor = "pointer";

            li.onclick = () => { 
                //Ferme autres listes ouvertes
                document.querySelectorAll('.liste-lab-user').forEach(list => {
                    //ParentNode = accéde à l’élément qui contient directement l’élément 
                    if (list.parentNode !== li) {
                        list.remove();
                    }
                });

                const AncienneListe = li.querySelector('.liste-lab-user');
                if (AncienneListe) {
                    AncienneListe.remove();
                    return;
                }
                db.all(
                    `SELECT id, labyrinthe FROM labyrinthe WHERE id_user = ?`,
                    [user.id],
                    (err, labs) => {
                        let ulLab = document.createElement('ul');
                        ulLab.className = "liste-lab-user";
                        ulLab.style.marginTop = "8px";
                        ulLab.style.marginLeft = "20px";
                        if (labs && labs.length > 0) {
                            labs.forEach(lab => {
                                const liLab = document.createElement('li');
                                liLab.textContent = `Labyrinthe #${lab.id}`;

                                //Bouton supprimer
                                const poubelle = document.createElement('span');
                                poubelle.innerHTML = "🗑️";
                                poubelle.title = "Supprimer ce labyrinthe";
                                poubelle.style.cursor = "pointer";
                                poubelle.style.marginLeft = "10px";
                                poubelle.onclick = (e) => {
                                    e.stopPropagation();
                                    if (confirm("Supprimer ce labyrinthe ?")) {
                                        db.run(`DELETE FROM labyrinthe WHERE id = ?`, [lab.id], function(err) {
                                            if (!err) {
                                                liLab.remove();
                                            } else {
                                                msg.textContent = "Erreur lors de la suppression du labyrinthe.";
                                                msg.style.color = "red";
                                                setTimeout(() => { msg.textContent = ""; }, 2000);
                                            }
                                        });
                                    }
                                };
                                liLab.appendChild(poubelle);

                                //Afficher labyrinthe dans admin
                                liLab.style.cursor = "pointer";
                                liLab.onclick = (e) => {
                                    if (e.target === poubelle) return;
                                    db.get(`SELECT labyrinthe FROM labyrinthe WHERE id = ?`, [lab.id], (err, row) => {
                                        if (row && row.labyrinthe) {
                                            const data = JSON.parse(row.labyrinthe);
                                            afficherLabyrintheAdmin(data);
                                        }
                                    });
                                };

                                ulLab.appendChild(liLab);
                            });
                        } else {
                            const liLab = document.createElement('li');
                            liLab.textContent = "Aucun labyrinthe";
                            ulLab.appendChild(liLab);
                        }
                        li.appendChild(ulLab);
                    }
                );
            };

            //Supprimer utilisateur
            const supp = document.createElement('span');
            supp.innerHTML = "🗑️";
            supp.title = "Supprimer";
            supp.style.cursor = "pointer";
            supp.style.marginLeft = "10px";
            supp.onclick = (e) => {
                e.stopPropagation();
                if (confirm("Supprimer cet utilisateur ?")) {
                    db.run(`DELETE FROM users WHERE id = ?`, [user.id], function(err) {
                        if (err) {
                            msg.textContent = "Erreur lors de la suppression.";
                            msg.style.color = "red";
                        } else {
                            li.remove();
                            msg.textContent = "Utilisateur supprimé.";
                            msg.style.color = "green";
                            setTimeout(() => { msg.textContent = ""; }, 2000);
                        }
                    });
                }
            };
            li.appendChild(supp);
            liste.appendChild(li);
        });
    }
    //Active = 1 sert a rien car pas attribution admin a user
    db.all(`SELECT id, username FROM users WHERE id NOT IN (SELECT id FROM admin WHERE active = 1)`, [], (err, rows) => {
        if (err) {
            msg.textContent = "Erreur lors du chargement.";
            msg.style.color = "red";
            return;
        }
        allUser = rows;
        afficheUser(allUser);
    });

    //Barre de recherche
    if (barreRecherche) {
        barreRecherche.addEventListener('input', () => {
            const value = barreRecherche.value.trim().toLowerCase();
            const filtered = allUser.filter(u => u.username.toLowerCase().includes(value));
            afficheUser(filtered);
        });
    }
});

function afficherLabyrintheAdmin(dataLabyrinthe) {
    const canvas = document.getElementById('affichageLabyrintheAdmin');
    const ctx = canvas.getContext('2d');
    canvas.style.display = "block";

    const {grille, taille, debut, fin} = dataLabyrinthe;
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