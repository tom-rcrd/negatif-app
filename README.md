# 🎞 Négatifs — Gestionnaire de négatifs argentiques

App Windows pour organiser, référencer et taguer des photos argentiques scannées.

---

## Installation & lancement

### Prérequis
- **Node.js** : https://nodejs.org (télécharger la version LTS)

### Première fois
```
1. Décompresser ce dossier où tu veux
2. Ouvrir un terminal dans ce dossier (clic droit > "Ouvrir dans le terminal")
3. npm install
4. npm start
```

### Lancer l'app ensuite
```
npm start
```

---

## Générer un .exe autonome

```
npm run build
```
→ Un fichier `.exe` installable sera créé dans le dossier `dist/`.

---

## Convention de nommage

Les fichiers sont renommés selon la structure :
```
PAGE_LIGNE_NÉGATIF
ex: 03_02_04.tif = Page 3, Ligne 2, Négatif 4
```

Le classeur est représenté par le **dossier** qui contient les scans.

---

## Structure des données

Chaque classeur contient un fichier `index.json` avec toutes les métadonnées :
```json
{
  "03_02_04": {
    "ref": "03_02_04",
    "date": "été 1998",
    "lieu": "Bruxelles",
    "personnes": "Paul, Marie",
    "tags": ["famille", "rue"],
    "notes": "Journée au marché",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

Ce fichier est **portable** : il voyage avec tes photos.

---

## Structure de dossiers recommandée

```
📁 MesNégatifs/              ← Dossier racine (à ouvrir dans l'app)
   📁 Classeur_01_Archive/
      scan_01.tif
      03_02_04.tif
      index.json             ← Créé automatiquement par l'app
   📁 Classeur_Pro_2023/
      01_01_01.tif
      index.json
```
