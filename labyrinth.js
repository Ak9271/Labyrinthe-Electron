const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.join(__dirname, 'users.db');
const db = new sqlite3.Database(dbPath);

//Labyrinthe
class Labyrinthe {
    constructor(largeur, hauteur) {
        this.largeur = largeur;
        this.hauteur = hauteur;
        this.grille = Array(hauteur).fill().map(() => Array(largeur).fill(1));
        this.debut = null;
        this.fin = null;
        this.solution = null;
    }

    generate(difficulte, taille) {
        //Vide la grille 
        this.grille = Array(this.hauteur).fill().map(() => Array(this.largeur).fill(1));

        const tailleCase= 600 / taille;
        const debutX = 1 + Math.floor(Math.random() * (taille - 2)/2)*2;
        const debutY = 1 + Math.floor(Math.random() * (taille - 2)/2)*2;
        
        this.creerPassage(debutX, debutY, taille);

        this.ajoutEntreeSortie(taille);

        this.creerFauxChemins(taille, difficulte);

        this.trouverChemin(taille);

        return {grille : this.grille, tailleCase: tailleCase, taille: taille};
    }

    creerPassage(x, y, taille) {
        this.grille[y][x] = 0;

        const directions = [
            [0, -2], //aller ver le haut
            [2, 0],  //droite
            [0, 2],  //bas
            [-2, 0]  //gauche
        ];

        directions.sort(() => Math.random() - 0.5);
        for (const [dx, dy] of directions) {
            const newX = x + dx;
            const newY = y + dy;

            //Verif si le chemin n'est pas deja visité et s'il est valide
            if (newX > 0 && newX < taille - 1 && newY > 0 && newY < taille - 1 && this.grille[newY][newX] === 1) {
                this.grille[y + dy / 2][x + dx / 2] = 0;
                this.creerPassage(newX, newY, taille);
            }
        }
    }
    
    creerFauxChemins(taille, difficulte) {
        const maxFauxChemins = Math.floor(taille * taille * 0.05); //max 5% du labyrinthe
        const facteur = Math.max(0, difficulte - 10);
        const numFauxChemins = Math.min(Math.floor(taille * facteur), maxFauxChemins);       
        for (let i = 0; i < numFauxChemins; i++) {
            let x, y;
            let essais = 0;
            do {
                x = 1 + Math.floor(Math.random() * (taille - 2));
                y = 1 + Math.floor(Math.random() * (taille - 2));
                essais++;
                if (essais > 100) break;
            } while (this.grille[y][x] === 1);

            const longueur = 2 + Math.floor(Math.random() * (2 + facteur));
            let posX = x;
            let posY = y;

            for (let j = 0; j < longueur; j++) {
                const direction = [[0,1], [1,0], [0,-1], [-1,0]];
                direction.sort(() => Math.random() - 0.5);

                let trouve = false;

                for (const [dx, dy] of direction) {
                    const newX = posX + dx;
                    const newY = posY + dy;
                    if (
                        newX > 0 && newX < this.largeur &&
                        newY > 0 && newY < this.hauteur &&
                        this.grille[newY][newX] === 1
                    ) {
                        this.grille[newY][newX] = 0;
                        posX = newX;
                        posY = newY;
                        trouve = true;
                        break;
                    }
                }
                if (!trouve) break;
            }
        }
    }
    
    ajoutEntreeSortie(taille) {
        //Ajoute entree en haut du labyrinthe
        const entreeX =  1 + Math.floor(Math.random() * (taille - 2)/2)*2;
        this.grille[0][entreeX] = 0;
        this.grille[1][entreeX] = 0;
        this.debut = {x: entreeX, y: 0};

        //Ajoute sortie en bas du labyrinthe
        const sortieX = 1 + Math.floor(Math.random() * (taille - 2)/2)*2;
        this.grille[taille-1][sortieX] = 0;
        this.grille[taille-2][sortieX] = 0;
        this.fin = {x: sortieX, y: taille-1};
    }

    trouverChemin(taille) {
        const chemin = []; 
        const dejaVisite = Array(taille).fill().map(() => Array(taille).fill(false));
        const recherche = (x, y) => {
            if (x < 0 || x >= taille || y < 0 || y >= taille || this.grille[y][x] === 1 || dejaVisite[y][x]) {
                return false;
            }
            dejaVisite[y][x] = true;
            chemin.push({x, y});

            if (x === this.fin.x && y === this.fin.y) {
                return true;
            }
            const directions = [
                [0, -1], //haut
                [1, 0],  //droite
                [0, 1],  //bas
                [-1, 0]  //gauche
            ];
            for (const [dx, dy] of directions) {
                if (recherche(x + dx, y + dy)) {
                    return true;
                }
            }
            chemin.pop();
            return false;
        };
        recherche(this.debut.x, this.debut.y);
        this.solution = chemin;
    }
}
//Fin logique labyrinthe


const canvas = document.getElementById('mazeCanvas');
const contexte = canvas.getContext('2d');
canvas.width = 600;
canvas.height = 600;
const labyrinthe = new Labyrinthe(200, 200); //Taille max de 200x200
let montrerChemin = false;
let labyrintheActuel = null;
let frameAnimation = null;
let indiceCheminActuel = 0;
let vitesseAnimation = 50; //en ms/case 

const selectVitesse = document.createElement('div');

document.querySelector('.controls').appendChild(selectVitesse);

document.getElementById('BoutonVitesse').addEventListener('click', () => {
    const BoutonVitesse = document.getElementById('BoutonVitesse');
    if (vitesseAnimation === 50) {
        vitesseAnimation = 10;
        BoutonVitesse.textContent = 'Vitesse: Rapide';
    } else if (vitesseAnimation === 10) {
        vitesseAnimation = 0;
        BoutonVitesse.textContent = 'Vitesse: Instantané';
    } else {
        vitesseAnimation = 50;
        BoutonVitesse.textContent = 'Vitesse: Normal';
    }
    if (montrerChemin) {
        indiceCheminActuel = 0;
        if (frameAnimation) {
            cancelAnimationFrame(frameAnimation);
        }
        animerSolution();
    }
});

document.getElementById('BoutonGenerer').addEventListener('click', () => {
    const difficulte = parseInt(document.getElementById('difficulte').value);
    const tailleBase = parseInt(document.getElementById('mazesize').value);

    let taille;
    //Petit
    if (tailleBase === 15) {
        const taillePetit = {
            1: 15,
            2: 40,
            3: 50,
            4: 60,
            5: 70,
            6: 80,
            7: 90,
            8: 100,
            9: 110,
            10: 120
        };
        taille = taillePetit[difficulte];
    //Moyen
    } else if (tailleBase === 40) {
        const tailleMoyen = {
            1: 40,
            2: 70,
            3: 85,
            4: 95,
            5: 100,
            6: 110,
            7: 120,
            8: 130,
            9: 140,
            10: 150 
        };
        taille = tailleMoyen[difficulte];
    // Grand
    } else {
        const tailleGrand = {
            1: 70,
            2: 90,
            3: 105,
            4: 115,
            5: 125,
            6: 135,
            7: 145,
            8: 160,
            9: 185,
            10: 200
        };
        taille = tailleGrand[difficulte];
    }

    montrerChemin = false;
    indiceCheminActuel = 0;
    if (frameAnimation) {
        cancelAnimationFrame(frameAnimation);
    }
    labyrintheActuel = labyrinthe.generate(difficulte, taille);
    creerLabyrinthe(labyrintheActuel);
});

document.getElementById('BoutonSolution').addEventListener('click', () => {
    if (!montrerChemin) {
        montrerChemin = true;
        indiceCheminActuel = 0;
        animerSolution(); //Affiche le chemin de la solution progressivement
    } else {
        montrerChemin = false;
        if (frameAnimation) {
            cancelAnimationFrame(frameAnimation);
        }
        creerLabyrinthe(labyrintheActuel);
    }
});

function animerSolution() {
    if (!montrerChemin || !labyrintheActuel || !labyrinthe.solution) return;
    creerLabyrinthe(labyrintheActuel);

    contexte.fillStyle = "#fff";
    const {taille} = labyrintheActuel;
    const tailleActuelleCase = canvas.width / taille;

    const longueurLabyrinthe = tailleActuelleCase * taille;
    const hauteurLabyrinthe = tailleActuelleCase * taille;

    const allignerX = Math.floor((canvas.width - longueurLabyrinthe) / 2);
    const allignerY = Math.floor((canvas.height - hauteurLabyrinthe) / 2);

    const tailleChemin = Math.floor(tailleActuelleCase * 0.8); //x 0.8 = taille du chemin
    const cheminAlligner = Math.floor((tailleActuelleCase - tailleChemin) / 2);

    for (let i = 0; i <= indiceCheminActuel; i++) {
        const point = labyrinthe.solution[i];
        contexte.fillRect(
            allignerX + (point.x * tailleActuelleCase) + cheminAlligner,
            allignerY + (point.y * tailleActuelleCase) + cheminAlligner,
            tailleChemin,
            tailleChemin
        );
    }
    indiceCheminActuel++;

    if (indiceCheminActuel < labyrinthe.solution.length) {
        if (vitesseAnimation === 0) {
            indiceCheminActuel = labyrinthe.solution.length - 1;
            animerSolution();
        } else {
            frameAnimation = requestAnimationFrame(()=> {
                setTimeout(animerSolution, vitesseAnimation);
            });
        }
    }
}

function creerLabyrinthe(dataLabyrinthe) {
    if (!dataLabyrinthe) return;
    const {grille, tailleCase, taille} = dataLabyrinthe;
    

    contexte.clearRect(0, 0, canvas.width, canvas.height); //Efface le contenu du canvas

    const tailleActuelleCase = tailleCase
    const largeurLabyrinthe = tailleActuelleCase * taille;
    const hauteurLabyrinthe = tailleActuelleCase * taille;
    const allignerX = Math.floor((canvas.width - largeurLabyrinthe) / 2);
    const allignerY = Math.floor((canvas.height - hauteurLabyrinthe) / 2);

    contexte.fillStyle = '#000000'; //noir
    contexte.fillRect(0, 0, canvas.width, canvas.height); //Dessine le fond en noir
    
    //dégradé case libre
    const grad = contexte.createLinearGradient(
        allignerX, allignerY,
        allignerX + largeurLabyrinthe, allignerY + hauteurLabyrinthe
    );
    grad.addColorStop(0, "#5dade2");
    grad.addColorStop(0.5, "#e170b7");
    grad.addColorStop(1, "#a084ee");

    for (let y = 0; y < taille; y++) {
        for (let x = 0; x < taille; x++) {
            if (grille[y][x] === 0) {
                contexte.fillStyle = grad;
                contexte.fillRect(
                    allignerX + (x * tailleCase), 
                    allignerY + (y * tailleCase), 
                    tailleCase, 
                    tailleCase
                );
            }
        }
    }
    //Dessine entrée
    contexte.fillStyle = '#4682b4';
    contexte.fillRect(
        allignerX + (labyrinthe.debut.x * tailleActuelleCase),
        allignerY + (labyrinthe.debut.y * tailleActuelleCase),
        tailleActuelleCase,
        tailleActuelleCase
    );
    
    //Dessine sortie
    contexte.fillStyle = 'pink';
    contexte.fillRect(
        allignerX + (labyrinthe.fin.x * tailleActuelleCase),
        allignerY + (labyrinthe.fin.y * tailleActuelleCase),
        tailleActuelleCase,
        tailleActuelleCase
    );
}

labyrintheActuel = labyrinthe.generate(1, 15);
creerLabyrinthe(labyrintheActuel);

function MiseAJourStatus() {
    const username = localStorage.getItem('username');
    const statusUser = document.getElementById('statusUser');
    const BoutonInscription = document.getElementById('BoutonInscription');
    const BoutonConnexion = document.getElementById('BoutonConnexion');
    const BoutonDeconnexion = document.getElementById('BoutonDeconnexion');
    const BoutonEnregistrer = document.getElementById('BoutonEnregistrer');
    const BoutonVoirLabyrinthes = document.getElementById('BoutonVoirLabyrinthes');
    const BoutonAdmin = document.getElementById('BoutonAdmin');

    if (username) {
        if (statusUser) statusUser.textContent = "Connecté sur " + username;
        if (BoutonInscription) BoutonInscription.style.display = "none";
        if (BoutonConnexion) BoutonConnexion.style.display = "none";
        if (BoutonDeconnexion) BoutonDeconnexion.style.display = "";
        if (BoutonEnregistrer) BoutonEnregistrer.style.display = "";
        if (BoutonVoirLabyrinthes) BoutonVoirLabyrinthes.style.display = "";
        if (BoutonAdmin) {
            db.get(
                `SELECT u.id, a.active FROM users u
                 JOIN admin a ON u.id = a.id
                 WHERE u.username = ? AND a.active = 1`,
                [username],
                (err, row) => {
                    if (row && row.active === 1) {
                        BoutonAdmin.style.display = "";
                    } else {
                        BoutonAdmin.style.display = "none";
                    }
                }
            );
        }
    } else {
        if (statusUser) statusUser.textContent = "";
        if (BoutonInscription) BoutonInscription.style.display = "";
        if (BoutonConnexion) BoutonConnexion.style.display = "";
        if (BoutonDeconnexion) BoutonDeconnexion.style.display = "none";
        if (BoutonEnregistrer) BoutonEnregistrer.style.display = "none";
        if (BoutonVoirLabyrinthes) BoutonVoirLabyrinthes.style.display = "none";
        if (BoutonAdmin) BoutonAdmin.style.display = "none";
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const BoutonDeconnexion = document.getElementById('BoutonDeconnexion');
    if (BoutonDeconnexion) {
        BoutonDeconnexion.addEventListener('click', () => {
            localStorage.removeItem('username');
            MiseAJourStatus();
        });
    }

    const BoutonInscription = document.getElementById('BoutonInscription');
    if (BoutonInscription) {
        BoutonInscription.addEventListener('click', () => {
            window.location.href = "inscription.html";
        });
    }

    const BoutonConnexion = document.getElementById('BoutonConnexion');
    if (BoutonConnexion) {
        BoutonConnexion.addEventListener('click', () => {
            window.location.href = "connexion.html";
        });
    }

    const BoutonEnregistrer = document.getElementById('BoutonEnregistrer');
    if (BoutonEnregistrer) {
        BoutonEnregistrer.addEventListener('click', () => {
            const username = localStorage.getItem('username');
            if (!username) {
                const msg = document.getElementById('message');
                if (msg) {
                    msg.textContent = "Vous devez être connecté pour enregistrer un labyrinthe.";
                    msg.style.color = "red";
                    setTimeout(() => {
                        msg.textContent = "";
                    }, 3000);
                }
                return;
            }
            if (!labyrintheActuel) {
                if (msg) {
                    msg.textContent = "Aucun labyrinthe à enregistrer";
                    msg.style.color = "red";
                    setTimeout(() => {
                        msg.textContent = "";
                    }, 3000);
                }
                return;
            }

            //Recup id-user
            db.get(
                `SELECT id FROM users WHERE username = ?`,
                [username],
                (err, row) => {
                    if (err || !row) {
                        const msg = document.getElementById('message');
                        if (msg) {
                            msg.textContent = "Utilisateur introuvable !";
                            msg.style.color = "red";
                            setTimeout(() => {
                                msg.textContent = "";
                            }, 3000);
                        }
                        return;
                    }
                    const id_user = row.id;

                    //Enregistre en JSON
                    const data = JSON.stringify(labyrintheActuel);

                    db.run(
                        `INSERT INTO labyrinthe (id_user, labyrinthe) VALUES (?, ?)`,
                        [id_user, data],
                        function(err) {
                            if (err) {
                                const msg = document.getElementById('message');
                                if (msg) {
                                    msg.textContent = "Erreur lors de l'enregistrement !";
                                    msg.style.color = "red";
                                    setTimeout(() => {
                                        msg.textContent = "";
                                    }, 3000);
                                }
                            } else {
                                const msg = document.getElementById('message');
                                if (msg) {
                                    msg.textContent = "Labyrinthe enregistré avec succès !";
                                    msg.style.color = "green";
                                    setTimeout(() => {
                                        msg.textContent = "";
                                    }, 3000);
                                }
                            }
                        }
                    );
                }
            );
        });
    }

    const BoutonVoirLabyrinthes = document.getElementById('BoutonVoirLabyrinthes');
    if (BoutonVoirLabyrinthes) {
        BoutonVoirLabyrinthes.addEventListener('click', () => {
            window.location.href = "listeLabyrinthe.html";
        });
    }

    const BoutonAdmin = document.getElementById('BoutonAdmin');
    if (BoutonAdmin) {
        const username = localStorage.getItem('username');
        if (username) {
            db.get(
                `SELECT u.id, a.active FROM users u
                 JOIN admin a ON u.id = a.id
                 WHERE u.username = ? AND a.active = 1`,
                [username],
                (err, row) => {
                    if (row && row.active === 1) {
                        BoutonAdmin.style.display = "";
                    } else {
                        BoutonAdmin.style.display = "none";
                    }
                }
            );
        } else {
            BoutonAdmin.style.display = "none";
        }
        BoutonAdmin.addEventListener('click', () => {
            window.location.href = "admin.html";
        });
    }
});