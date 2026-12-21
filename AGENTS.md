# OBS MIDI Launcher React

Régie côté navigateur pour changer la scène programme d’OBS Studio et lancer des samples audio locaux via MIDI. Le projet utilise React 19, TypeScript strict et Vite.

## Commandes

| Commande | Usage |
| --- | --- |
| `npm ci` | Installer les dépendances depuis `package-lock.json`. |
| `npm run dev` | Lancer Vite. Ouvrir `/` pour la régie réelle et `/?preview=regie` pour la démo. |
| `npm run lint` | Vérifier le code avec ESLint. |
| `npm run build` | Vérifier les types avec `tsc -b` et produire `dist/`. |

Le dépôt prend aussi en charge pnpm et suit les deux fichiers de verrouillage. Utiliser un seul gestionnaire par installation et limiter les changements de lockfiles aux mises à jour de dépendances.

## Où intervenir

- [`src/App.tsx`](src/App.tsx) charge la régie réelle ou la démo selon `preview=regie`.
- [`src/features/control-room/`](src/features/control-room/) contient l’interface. `ControlRoom.tsx` relie les hooks aux vues. `ControlRoomLayout.tsx`, `ControlRoomPanels.tsx` et `ControlRoomDialog.tsx` sont partagés avec la démo. `AssignmentEditor.tsx` édite les assignations réelles et `controlRoomTypes.ts` définit les types et l’index utilisés par la régie.
- [`src/hooks/`](src/hooks/) gère les intégrations navigateur. `obs/` gère la session WebSocket et les réglages, `midi/` les périphériques et le chargement des assignations, `audio/` l’import et la lecture.
- [`src/libs/midiMappingDbClient.ts`](src/libs/midiMappingDbClient.ts) charge SQLite via `sql.js` et le WASM fourni par Vite, puis conserve la base dans `localStorage` sous `midi_mappings_db`.

## Comportements à préserver

- **Interface.** Garder les libellés en français, les styles de régie dans `controlRoom.css` avec le préfixe `cr-`, et la gestion du focus et d’Échap dans le dialogue partagé. Reporter les changements d’interface pertinents dans `ControlRoomPreview.tsx`, où les connexions et la lecture sont simulées.
- **OBS.** La scène active suit les événements de la scène programme, y compris les changements faits dans OBS. Garder les protections contre les réponses d’une session devenue obsolète. La lecture audio reste utilisable quand OBS est déconnecté.
- **MIDI.** Les assignations sont indexées par note (`0–127`), indépendamment du canal. Le hook filtre les appuis répétés jusqu’au relâchement. Dans l’éditeur, une note reçue sert à la capture et ne déclenche aucune action.
- **Persistance.** Conserver la lecture des bases existantes et l’identité des cibles (`type` et nom de scène ou de sample). Pour les anciens doublons, le plus petit ID reste actif et les autres restent éditables. Une réassignation exige une confirmation dans l’éditeur, puis une nouvelle vérification des conflits à l’écriture. Préserver la synchronisation entre onglets et le verrou Web Locks lorsqu’il est disponible.
- **Samples.** Le stockage local conserve le nom et le type. Le fichier reste en mémoire et doit être rattaché après rechargement. Réimporter sous le même identifiant et conserver les assignations lors du retrait d’un sample. Un déclenchement MIDI relance la piste depuis le début. Le bouton de lecture permet aussi la pause et la reprise.

## Vérifications

- Après une modification de code, lancer `npm run lint` et `npm run build`. Le dépôt ne fournit pas de script de tests automatisés.
- Pour une modification d’interface, vérifier le parcours touché dans la régie réelle et, s’il est simulé, dans la démo avec les états « En régie » et « Premier lancement ».
- Pour une modification d’intégration, vérifier le parcours concerné avec le matériel disponible. Pour OBS, tester aussi un changement de scène depuis OBS. Pour MIDI, vérifier la capture puis le déclenchement. Pour la persistance, vérifier le rechargement et, si l’écriture change, les modifications concurrentes dans deux onglets. Pour l’audio, vérifier le réimport d’un sample assigné après rechargement.
