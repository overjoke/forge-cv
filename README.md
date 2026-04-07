# 📄 CV Forge — Reformateur de CV intelligent

Application web qui transforme n'importe quel CV en un format professionnel structuré, propulsée par Claude AI.

## ✨ Fonctionnalités

- 📤 **Upload de CV** : PDF, DOCX, TXT ou texte collé directement
- 🤖 **Analyse IA** : Claude extrait automatiquement toutes les informations
- ✏️ **Éditeur complet** : Modifiez chaque section avant génération
- 📥 **Export DOCX** : Téléchargez votre CV dans un format professionnel
- 🔒 **100% privé** : Aucune donnée stockée

---

## 🚀 Installation & Test local

### 1. Prérequis
- [Node.js](https://nodejs.org) v18+
- [Netlify CLI](https://docs.netlify.com/cli/get-started/) : `npm install -g netlify-cli`
- Une clé API Anthropic : [console.anthropic.com](https://console.anthropic.com)

### 2. Installer les dépendances

```bash
cd cv-forge
npm install
```

### 3. Configurer la clé API

Créez un fichier `.env` à la racine :

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx
```

> ⚠️ Ne committez jamais ce fichier ! Il est dans `.gitignore`.

### 4. Lancer en local

```bash
npx netlify dev
```

Ouvrez [http://localhost:8888](http://localhost:8888)

---

## 🌐 Déploiement sur Netlify

### Option A — Via Netlify CLI

```bash
# Connexion
netlify login

# Initialiser le projet
netlify init

# Définir la variable d'environnement
netlify env:set ANTHROPIC_API_KEY sk-ant-xxxxxxxxxxxxxxxx

# Déployer
netlify deploy --prod
```

### Option B — Via l'interface Netlify (recommandé)

1. Poussez le code sur GitHub :
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/votre-user/cv-forge.git
   git push -u origin main
   ```

2. Allez sur [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import from Git**

3. Sélectionnez votre repo GitHub

4. Configuration de build :
   - **Publish directory** : `public`
   - **Functions directory** : `netlify/functions`

5. Ajoutez la variable d'environnement :
   - **Site settings** → **Environment variables** → **Add variable**
   - Key : `ANTHROPIC_API_KEY`
   - Value : votre clé API

6. Cliquez **Deploy site** 🎉

---

## 📁 Structure du projet

```
cv-forge/
├── public/
│   └── index.html          # Application frontend
├── netlify/
│   └── functions/
│       ├── parse-cv.js     # Analyse IA du CV (Claude)
│       └── generate-cv.js  # Génération du DOCX
├── netlify.toml            # Configuration Netlify
├── package.json
├── .env                    # Variables locales (non committées)
├── .gitignore
└── README.md
```

---

## 💡 Utilisation

1. **Importez** votre ancien CV (PDF, DOCX ou texte)
2. Cliquez **"Analyser avec l'IA"** — Claude extrait toutes vos infos
3. **Vérifiez** et modifiez les informations dans l'éditeur
4. Choisissez le format (**DOCX** recommandé)
5. Cliquez **"Générer mon CV"** et téléchargez !

> **Note PDF** : Pour obtenir un PDF, ouvrez le DOCX dans Word/LibreOffice puis Fichier → Enregistrer sous → PDF.

---

## 🛠️ Tech Stack

- **Frontend** : HTML/CSS/JS vanilla (zéro dépendances front)
- **Backend** : Netlify Functions (Node.js)
- **IA** : Claude Sonnet (Anthropic API)
- **Génération DOCX** : `docx` npm package
- **Extraction PDF** : `pdf.js` (client-side)
- **Extraction DOCX** : `mammoth.js` (client-side)
