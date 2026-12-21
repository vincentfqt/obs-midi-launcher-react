# OBS MIDI Launcher React

OBS MIDI Launcher est une régie React qui permet de changer de scène dans OBS Studio et de lancer des samples audio locaux depuis un contrôleur MIDI.

## Fonctionnalités

- Affichage de la scène programme et synchronisation des changements effectués dans OBS.
- Import de samples audio et commandes de lecture, pause et arrêt accessibles sans connexion OBS.
- Sélection d’un contrôleur Web MIDI et assignation de notes aux scènes ou aux samples.
- Gestion des conflits lors d’une réassignation et conservation des assignations dans le navigateur.

## Prérequis

- [Node.js](https://nodejs.org/) (version recommandée : >= 18)
- [OBS Studio](https://obsproject.com/) avec le serveur WebSocket activé pour contrôler les scènes
- Un navigateur compatible Web MIDI et un contrôleur branché pour les déclenchements MIDI

## Installation

### Cloner le dépôt

```bash
git clone https://github.com/vincentfqt/obs-midi-launcher-react.git
cd obs-midi-launcher-react
```

### Installer les dépendances

```bash
npm install
```

ou

```bash
pnpm install
```

## Lancement de l'application

```bash
npm run dev
```

ou

```bash
pnpm run dev
```

La régie est accessible à l’adresse [http://localhost:5173](http://localhost:5173). Le [mode démonstration](http://localhost:5173/?preview=regie) simule OBS, le MIDI et la lecture audio.

## Configuration

1. **OBS WebSocket**

- Activez le serveur WebSocket dans OBS Studio, puis ouvrez le bouton **OBS** dans la barre de la régie.
- Notez l'adresse et le port (par défaut : `ws://localhost:4455`).
- Configurez un mot de passe sécurisé dans OBS.

2. **Connexion MIDI**

- Branchez votre contrôleur MIDI.
- Ouvrez **MIDI**, autorisez l’accès, puis sélectionnez le contrôleur.

3. **Assignation des actions**

- Utilisez l’icône de lien sur une scène ou un sample. Appuyez sur une touche MIDI ou choisissez une note, puis enregistrez.
- En cas de conflit, l’interface affiche la cible actuelle et demande de confirmer la réassignation. Le panneau **Assignations MIDI** permet aussi de modifier la cible ou de supprimer une assignation.
- Après rechargement, la liste des samples et ses assignations sont restaurées. Utilisez **Réimporter** pour rattacher le fichier d’un sample à sa fiche.

## Structure du projet

Voici la structure principale du projet :

```text
obs-midi-launcher-react/
├── public/                  # Fichiers statiques (images, icônes, etc.)
├── src/
│   ├── features/
│   │   └── control-room/    # Régie, panneaux, édition MIDI et démonstration
│   ├── hooks/               # Sessions OBS et MIDI, lecteur et liste d’assignations
│   ├── libs/                # Persistance des assignations avec sql.js
│   ├── types/               # Types TypeScript partagés
│   ├── App.tsx              # Point d’entrée React
│   ├── main.tsx             # Bootstrap de l’app
│   └── ...                  # Autres fichiers de config ou utilitaires
├── package.json             # Dépendances et scripts
├── vite.config.ts           # Configuration Vite
├── tsconfig*.json           # Config TypeScript
├── README.md                # Documentation du projet
└── ...                      # Autres fichiers de configuration
```

Les assignations utilisent la base SQLite locale existante. Si deux anciennes assignations partagent une note, la plus ancienne reste active. L’interface indique le doublon et permet de le modifier ou de le supprimer.

## Contribuer

Si vous souhaitez contribuer à ce projet, n'hésitez pas à ouvrir une issue ou une pull request. Toute contribution est la bienvenue !

## Auteurs

- **vincentfqt** - _Développeur principal_ - [vincentfqt](https://github.com/vincentfqt)

## Licence

Ce projet est sous licence MIT.

---

_Ce document a été rédigé pour ce projet et ne reprend pas de documentation publique existante._
