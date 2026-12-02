# Complete GitHub Setup Guide — Book Yatra

Project folder: `C:\Users\aayush\.gemini\antigravity\scratch\bookyatra-redesign`

## Step 1: Install Git and GitHub CLI (Windows)
Open PowerShell and run:
```powershell
winget install --id Git.Git -e --source winget
winget install --id GitHub.cli -e --source winget
```
Close and reopen PowerShell after installing so `git` and `gh` are available in PATH.

## Step 2: Configure Your Git Identity
Replace with your name and GitHub email:
```powershell
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

## Step 3: Sign In to GitHub
```powershell
gh auth login
```
Choose:
- **GitHub.com**
- **HTTPS**
- **Yes** (Authenticate Git with your GitHub credentials)
- **Login with a web browser** (complete sign-in in the browser)

## Step 4: Initialize & Push the Project to GitHub
```powershell
cd C:\Users\aayush\.gemini\antigravity\scratch\bookyatra-redesign
git init -b main
git add .
git commit -m "Initial Book Yatra redesign with booking desk"
gh repo create bookyatra-redesign --private --source=. --remote=origin --push
```
*(Change `--private` to `--public` if you want a public repository or free GitHub Pages hosting.)*

## Step 5: Connect for Live Hosting (Pick One)
- **Option A — Netlify (Recommended for Forms + Email Notifications):**
  1. Go to `https://app.netlify.com` → **Add new project → Import an existing project → GitHub**.
  2. Select `bookyatra-redesign` (`netlify.toml` already sets `publish = "."`).
  3. Enable **Forms → Enable form detection**, redeploy once, and add your email under **Notifications → Form submission notifications**.
  4. Every time you `git push`, Netlify updates your live site automatically.
- **Option B — GitHub Pages (Static hosting only, WhatsApp booking button):**
  1. Make the repo public (or use GitHub Pro for private Pages).
  2. Go to **Repository → Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
  3. Your site will be live at `https://<your-username>.github.io/bookyatra-redesign/`.

## Daily Update Workflow (Whenever You Edit Files)
```powershell
cd C:\Users\aayush\.gemini\antigravity\scratch\bookyatra-redesign
git add .
git commit -m "Update website content"
git push
```
