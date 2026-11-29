# Bee Prepared: how to run the prototype

Bee Prepared is a clickable prototype of a task manager app for students. It runs in the web browser and needs no backend or database: all data is sample data saved in your browser.

The design decisions (colors, fonts, why things changed from the wireframes) are described in [DESIGN.md](DESIGN.md).

**Quick start (if you already have Node.js):**

```bash
npm install
npm run dev
```

Run these inside the project folder (the one with `package.json`), then open the address it prints (usually http://localhost:5173). If anything here is unfamiliar, follow the steps below.

---

## 1. Get the project files

### With git

```bash
git clone https://github.com/f-anna/bee-prepared-app.git
cd bee-prepared-app
```

### Without git (download by hand)

You don't need git. Use any of these:

- **From GitHub:**
  1. Open https://github.com/f-anna/bee-prepared-app.
  2. Click the green **Code** button.
  3. Click **Download ZIP**.
  4. Unzip the file anywhere, for example on your Desktop.
- **From a teammate:** ask them to zip the project folder **without** the `node_modules` folder (it is huge and gets recreated anyway), send it to you, and unzip it.
- **From a USB stick or shared drive:** copy the project folder to your computer. Again, `node_modules` is not needed.

After unzipping you should have a folder (for example `bee-prepared-app-main`) that contains `package.json`. Everything below happens inside that folder.

---

## 2. Install Node.js (this also gives you npm)

You **don't need to install React** or anything else separately. React, Vite and every other library are downloaded automatically by `npm install` in step 3. The only program you need is **Node.js**, and npm comes with it.

Required version: **Node.js 20.19 or newer** (22 or 24 LTS recommended).

### Check whether you already have it

Open a terminal:
- **Windows:** press Start, type `PowerShell`, open it.
- **macOS:** open the Terminal app.
- **Linux:** open your terminal.

Then type:

```bash
node -v
npm -v
```

If both print a version number (for example `v22.12.0` and `10.9.0`), skip to step 3.
If you see "command not found", "not recognized", or a version below 20.19, install Node.js as shown below.

### Windows
1. Go to https://nodejs.org and download the **LTS** installer (`.msi`).
2. Run it and keep the default options.
3. **Close and reopen** PowerShell, then check `node -v` again.

Using a school or work computer without admin rights? See [Run without installing anything](#4-run-without-installing-anything).

### macOS
- Download the **LTS** installer (`.pkg`) from https://nodejs.org and run it, **or**
- if you use Homebrew: `brew install node`

### Linux (Ubuntu, Debian, also WSL on Windows)
The `nodejs` package from the system is often too old, so nvm is the recommended way:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
# close and reopen the terminal, then:
nvm install --lts
node -v
```

---

## 3. Run the app

In the terminal, go into the project folder (the one that contains `package.json`). Replace the path with wherever you put it:

```bash
cd path/to/bee-prepared-app
```

Tip: on Windows you can type `cd ` (with a space) and then drag the folder into the PowerShell window to paste its path.

Install the libraries. You only need to do this once; it takes about a minute and needs internet:

```bash
npm install
```

Start the app:

```bash
npm run dev
```

You will see something like:

```
  VITE ready in 300 ms
  ➜  Local:   http://localhost:5173/
```

Open **http://localhost:5173** in your browser (Chrome, Edge, Firefox or Safari).

- On a laptop the app is shown inside a phone frame.
- To stop it, go back to the terminal and press **Ctrl + C**.
- Next time, only `npm run dev` is needed; `npm install` was a one-time step.

### Log in
The login form is already filled in with the demo account (`bob@gmail.com`). Just press **Log in**. Any email and a password of at least 8 characters also work.

### Open it on your phone
1. Connect your phone and computer to the **same Wi-Fi**.
2. Start the app with:

   ```bash
   npm run dev -- --host
   ```

3. Open the **Network** address it prints (for example `http://192.168.1.23:5173`) in your phone's browser.

### Tips for a demo
- **Settings → Fast focus timers:** a 25-minute focus session finishes in 25 seconds.
- **Settings → Reset demo data:** restores the original sample semester.

---

## 4. Run without installing anything

### Option A: in the browser, using StackBlitz (no installation at all)
StackBlitz runs Node.js inside your browser tab. It works best in Chrome or Edge.

- **Easiest:** open this address:

  https://stackblitz.com/github/f-anna/bee-prepared-app

  StackBlitz installs everything and starts the app by itself.
- **If you only have the files:**
  1. Go to https://stackblitz.com and create a new **Vite + React + TypeScript** project.
  2. Delete its files.
  3. Drag in the project files, except `node_modules` and `dist`.
  4. If it does not start by itself, run `npm install` and then `npm run dev` in its built-in terminal.

GitHub Codespaces also works: on the repository page choose **Code → Codespaces → Create codespace**, then follow step 3 in its terminal.

### Option B: portable Node.js on Windows (no admin rights needed)
1. On https://nodejs.org/en/download pick **Windows**, then **Standalone Binary (.zip)**, and download it.
2. Unzip it, for example to `C:\Users\<you>\node`.
3. In PowerShell, make it usable for this window only:

   ```powershell
   $env:Path = "C:\Users\<you>\node\node-v22.12.0-win-x64;" + $env:Path
   node -v
   ```

   Use the real folder name from your unzip.
4. Continue with [step 3](#3-run-the-app) in the same window.

### Option C: use a ready-built version (no Node.js on this computer)
Someone who has Node.js can build the app once:

```bash
npm run build
```

This creates a `dist` folder with plain HTML, CSS and JavaScript. Send that folder (as a zip) to the person who wants to run it.

Opening `dist/index.html` by double-click gives a blank page, because browsers block the app's scripts when they come from a file on disk. It has to be served by a small local web server.

If Python is installed (it often is on macOS and Linux), run this inside the `dist` folder:

```bash
python3 -m http.server 8000      # on Windows: py -m http.server 8000
```

Then open http://localhost:8000.

The `dist` folder can also be put on a free static host, which gives you a shareable link you can open on any phone:
- **Netlify Drop:** drag the folder onto https://app.netlify.com/drop.
- **GitHub Pages**, or similar.

Note: `dist` is listed in `.gitignore`, so it is **not** included when you clone or download the repository. It has to be built (and shared) separately.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `node` / `npm` is "not recognized" or "command not found" | Node.js is not installed, or the terminal was opened before installing. Close and reopen the terminal. |
| `npm install` says your Node version is unsupported, or it fails with odd syntax errors | Your Node.js is too old. Install the current LTS (step 2). |
| Windows: "running scripts is disabled on this system" | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell, or use Command Prompt (`cmd`) instead. |
| `npm install` fails with network or proxy errors | Check your internet. On a school or company network, try another network (for example a phone hotspot). |
| `npm run dev` says "Missing script: dev" | You are in the wrong folder. `cd` into the project folder (the one that contains `package.json`). |
| Port 5173 is already in use | Vite picks the next free port automatically. Use the address it prints. |
| Blank white page after double-clicking `index.html` | Use `npm run dev`, or serve `dist` as in Option C. |
| The phone can't open the Network address | Both devices must be on the same Wi-Fi. Allow Node.js through the firewall if Windows asks. |
| Data looks wrong or old | Settings → **Reset demo data**, or clear the site's data in the browser. |
