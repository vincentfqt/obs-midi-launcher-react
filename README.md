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
git clone https://github.com/votre-utilisateur/obs-midi-launcher-react.git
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

## Licence

Ce projet est sous licence MIT.

---

_Ce document a été rédigé pour ce projet et ne reprend pas de documentation publique existante._
