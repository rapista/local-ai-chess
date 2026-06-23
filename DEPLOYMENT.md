# Majestic Wooden Chess - Local Setup & Deployment Guide

This guide provides step-by-step instructions for running and deploying the **Majestic Wooden Chess** application on your local PC (Windows, macOS, or Linux).

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your machine:

1. **Node.js** (Recommended: **v18.x or above** / **v20.x (LTS)**)
   - Download from [nodejs.org](https://nodejs.org/)
2. **npm** (usually comes bundled with Node.js) or **Yarn** / **pnpm**
3. Optional: **Git** (for cloning code directly)
   - Download from [git-scm.com](https://git-scm.com/)

---

## 🚀 Step 1: Getting the Code

If you downloaded the code as a `.zip` export from Google AI Studio:
1. Extract the `.zip` archive into a folder of your choice (e.g., `C:\Games\majestic-chess` or `~/projects/majestic-chess`).
2. Open your terminal or Command Prompt application.
3. Classically navigate to the extracted directory:
   ```bash
   cd path/to/your/extracted-folder
   ```

---

## 📥 Step 2: Installing Dependencies

Install the required node packages defined in `package.json`:

```bash
# Using npm
npm install

# Or using yarn
yarn install

# Or using pnpm
pnpm install
```

---

## 🛠️ Step 3: Local Configuration (Optional)

The application communicates with Google Gemma AI for the Chess opponent moves. You can configure any environment variables needed or use the fallback local engine that comes built-in:

1. Look for the `.env.example` file in the root folder.
2. Duplicate it and rename the duplicated file to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Open `.env` in any text editor of your choice (Notepad, VS Code, etc.) and complete any required API configuration parameters.

---

## 💻 Step 4: Running the Local Development Server

Run the development server to test and play the game on your local network:

```bash
npm run dev
```

The output terminal should display:
```
  VITE v6.2.3  ready in 234 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: http://xxx.xxx.xxx.xxx:3000/
```

- Open `http://localhost:3000` in your web browser of choice.
- **Drag and Drop / Navigation**: Fully responsive. Enjoy the brand new **WOODLAND** theme and standard vintage boards smoothly with interactive spells!

---

## 📦 Step 5: Building and Deploying for Production

To pack and build the applet for high-performance production distribution:

### 1. Generate Static Assets
This bundles, builds, minifies, and optimizes the TypeScript, React, and CSS assets inside the `/dist` output directory.

```bash
npm run build
```

### 2. Live Preview Built Files Locally
To test if your production bundle works flawlessly on your computer:

```bash
npm run preview
```

### 3. Deploying to Public Web Hosting
Because this is a modern high-performance Single-Page Application (SPA) driven by React and Vite:
- You can upload the contents of the `/dist` directory to **any** standard static web server or host!
- Suggested popular platforms (most offer **free tier hosting**):
  - **Vercel**: Install the Vercel CLI (`npm install -g vercel`) and execute `vercel` in the folder.
  - **Netlify**: Drag and drop the built `/dist` folder directly onto your Netlify dashboard!
  - **Firebase Hosting**: Run `firebase init hosting` and point the public deploy path to `dist`.
  - **GitHub Pages**: Fast static hosting directly from a GitHub repository.

---

## 🛡️ Troubleshooting

- **Port 3000 in use?**
  Vite will automatically fall back to another available port or raise a query. If you'd like to configure a different custom port, edit the `package.json` dev script or run:
  ```bash
  npx vite --port 8080
  ```
- **Piece Drag-and-Drop is sluggish?**
  Double-check that Hardware Acceleration is turned ON in your browser's settings under System & Performance.

---

👑 *Brought to you with premium craftsmanship. Good luck on the chess battlefield against the AI Overlord!*
