# Book Yatra — Complete Laptop Setup Guide

Project folder: `C:\Users\aayush\.gemini\antigravity\scratch\bookyatra-redesign`

## Step 1: Turn On 24x7 Local Server (Runs Automatically on Windows Login)
1. Open the folder `C:\Users\aayush\.gemini\antigravity\scratch\bookyatra-redesign`.
2. Double-click **`install-24x7.bat`**.
3. Your site is now configured to start silently in the background every time you sign in to Windows at:
   - **Customer Site:** `http://localhost:8123/`
   - **Your Bookings Desk:** `http://localhost:8123/bookings.html`
4. To stop and remove the auto-start server anytime, double-click **`stop-24x7.bat`**.

## Step 2: Monitor & Manage Client Bookings
1. Double-click **`open-bookings.bat`** (or open `http://localhost:8123/bookings.html`).
2. Click **Enable Browser Alerts** once in the top bar.
3. Whenever a client submits a hotel booking:
   - A **Windows desktop notification** pops up automatically (`notify.ps1`).
   - The open `bookings.html` tab plays a **chime** and updates `(N NEW)` in the tab title.
   - All entries are saved to `bookings.json` and `bookings.csv` inside this folder.
   - Use the **Status** dropdown (`New`, `Contacted`, `Confirmed`, `Cancelled`), **Reply on WhatsApp**, or **Export CSV** to manage leads.

## Step 3: Share a Live Public Link with Clients
- **Option A — Quick Tunnel (from your laptop):**
  1. Make sure your 24x7 server is running.
  2. Double-click **`share-client-link.bat`**.
  3. Copy the `https://....lhr.life` URL printed in the window and send it to your client (keep the window open while they browse).
- **Option B — Permanent Hosting on Netlify (Stays online even when laptop is off):**
  1. Open https://app.netlify.com/drop (or sign in to Netlify CLI and run `netlify deploy --prod`).
  2. Upload/deploy the `bookyatra-redesign` folder (`netlify.toml` is already configured).
  3. In Netlify Dashboard: go to **Forms → Enable form detection**, redeploy once, then go to **Project configuration → Notifications → Form submission notifications** and add your email (`contact@bookyatra.in`) for instant email alerts.
