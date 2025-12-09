# Générateur de Labyrinthes Electron

Une application de bureau réalisée avec **Electron** permettant de générer, résoudre, enregistrer et gérer des labyrinthes, avec gestion des utilisateurs et interface d'administration.  
Le projet propose une interface graphique colorée, inspirée d'un thème dégradé bleu/violet/rose.

---

## Fonctionnalités

- **Génération de labyrinthes** de différentes tailles et niveaux de difficulté
- **Déplacement interactif** dans le labyrinthe (flèches du clavier)
- **Affichage de la solution** animée du labyrinthe
- **Enregistrement** des labyrinthes pour chaque utilisateur
- **Gestion des utilisateurs** : inscription, connexion, déconnexion
- **Liste des labyrinthes enregistrés** par utilisateur (avec affichage et suppression)
- **Interface d'administration** :
  - Liste des utilisateurs
  - Suppression d'utilisateurs (et de tous leurs labyrinthes)
  - Visualisation et suppression des labyrinthes de chaque utilisateur
  - Statistiques globales (nombre d'utilisateurs)
- **Thème graphique** harmonisé sur toutes les pages (dégradé, boutons colorés)

---

## Installation

1. **Cloner le dépôt :**
   ```bash
   git clone <url-du-repo>
   cd Electron
   ```

2. **Installer les dépendances :**
   ```bash
   npm install
   ```

3. **Lancer l'application :**
   ```bash
   npm start
   ```

---

## Structure du projet

- `index.html` / `index.css` : Page principale (générateur de labyrinthes)
- `labyrinth.js` : Logique de génération, affichage et résolution du labyrinthe
- `admin.html` / `admin.js` / `admin.css` : Interface et logique d'administration
- `listeLabyrinthe.html` / `listeLabyrinthe.js` / `listeLabyrinthe.css` : Liste et gestion des labyrinthes enregistrés
- `connexion.html` / `connexion.js` / `connexion.css` : Page de connexion
- `inscription.html` / `auth.js` / `inscription.css` : Page d'inscription
- `main.js` : Point d'entrée Electron, gestion des fenêtres et de la base SQLite
- `users.db` : Base de données SQLite (utilisateurs, labyrinthes, admins)

---

## Utilisation

- **Générer un labyrinthe** : Choisissez la difficulté et la taille, puis cliquez sur "Generate Maze".
- **Résoudre** : Utilisez les flèches du clavier pour déplacer le joueur ou cliquez sur "Show Solution" pour voir la solution animée.
- **Enregistrer** : Connectez-vous ou inscrivez-vous, puis cliquez sur "Enregistrer le labyrinthe".
- **Voir mes labyrinthes** : Accédez à la liste de vos labyrinthes enregistrés, visualisez-les ou supprimez-les.
- **Admin** : Si vous êtes administrateur, accédez à la gestion des utilisateurs et labyrinthes via le bouton Admin.

---

## Thème graphique

- **Dégradé principal** : `linear-gradient(135deg, #4682b4 0%, #b94d8b 50%, #6c5ebf 100%)`
- **Boutons** : Couleurs harmonisées (bleu, violet, rose)
- **Containers** : Dégradé secondaire pour les encarts
---

## Technologies utilisées

- [Electron]
- [SQLite3]
- [Node.js]
- HTML5, CSS3, JavaScript


## Auteur

Projet réalisé par Akchayan, Boundiou, Kalvin.
