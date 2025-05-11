# OBS MIDI Launcher React

Ce projet est une application React permettant de contrôler OBS Studio via des messages MIDI. Il facilite l'automatisation de scènes, de sources et d'autres actions dans OBS à l'aide de contrôleurs MIDI.

## Fonctionnalités

- **Détection et gestion des périphériques MIDI**
- **Contrôle des scènes et sources OBS**
- **Interface utilisateur intuitive**
- **Configuration personnalisable des raccourcis MIDI**

## Prérequis

- [Node.js](https://nodejs.org/) (version recommandée : >= 18)
- [OBS Studio](https://obsproject.com/) avec le plugin [obs-websocket](https://github.com/obsproject/obs-websocket)
- Un contrôleur MIDI compatible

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

L'application sera accessible sur [http://localhost:5173](http://localhost:5173).

## Configuration

1. **OBS WebSocket**

- Activez le plugin obs-websocket dans OBS Studio.
- Notez l'adresse et le port (par défaut : `ws://localhost:4455`).
- Configurez un mot de passe sécurisé dans OBS.

2. **Connexion MIDI**

- Branchez votre contrôleur MIDI.
- Sélectionnez-le dans l'interface de l'application.

3. **Assignation des actions**

- A l'aide du bouton d'édition, Associez des notes ou contrôleurs MIDI à des actions OBS (changement de scène, activation de source, etc.).

## Structure du projet

Voici la structure principale du projet :

```text
obs-midi-launcher-react/
├── public/                  # Fichiers statiques (images, icônes, etc.)
├── src/
│   ├── assets/              # Images et ressources statiques
│   ├── components/          # Composants React réutilisables
│   │   ├── audio/           # UI et logique des samples audio
│   │   ├── mapping/         # UI pour l’édition des mappings MIDI
│   │   ├── midi/            # UI et logique MIDI (sélection, assignation, table)
│   │   └── obs/             # UI et logique de connexion/contrôle OBS
│   ├── hooks/               # Hooks personnalisés (audio, midi, obs, mapping)
│   ├── libs/                # Fonctions utilitaires (midi, obs, sql.js, etc.)
│   ├── pages/               # Pages principales de l’application (MainApp)
│   ├── stores/              # (optionnel) Stores ou contextes globaux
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

- **audio/** : gestion des samples audio, boutons, panel, suppression, etc.
- **midi/** : sélection du device, assignation, table des mappings.
- **obs/** : connexion à OBS, gestion des scènes, formulaire de connexion.
- **hooks/** : toute la logique réutilisable (useAudioSamples, useMidi, etc.).
- **libs/** : clients utilitaires (obs-websocket, sql.js, etc.).

## Contribuer

Si vous souhaitez contribuer à ce projet, n'hésitez pas à ouvrir une issue ou une pull request. Toute contribution est la bienvenue !

## Auteurs

- **vincentfqt** - _Développeur principal_ - [vincentfqt](https://github.com/vincentfqt)

## Licence

Ce projet est sous licence MIT.

---

_Ce document a été rédigé pour ce projet et ne reprend pas de documentation publique existante._
