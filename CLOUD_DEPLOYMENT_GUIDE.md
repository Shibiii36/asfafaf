# ☁️ EmbedX Lead Engine — Cloud Deployment Guide (24/7 Automation)

To make your automation run **continuously 24 hours a day, 365 days a year—even when your laptop is switched off**, deploy your app in two simple parts:

---

## 1️⃣ Deploy Backend (24/7 Engine & Database) to Render.com

Render is a cloud hosting provider that will keep your Node.js backend and pipeline worker running 24/7 in the cloud.

1. Go to **[Render.com](https://render.com/)** and sign up for a free account (with GitHub or email).
2. Click **New +** ➔ **Web Service**.
3. Connect your GitHub repository (or upload your code).
4. Configure the service settings:
   * **Name**: `embedx-lead-engine-backend`
   * **Root Directory**: `backend`
   * **Environment**: `Node`
   * **Build Command**: `npm install`
   * **Start Command**: `node src/server.js`
5. Click **Create Web Service**.
6. Once deployed, Render will give you a live cloud URL (for example: `https://embedx-lead-engine-backend.onrender.com`). **Copy this URL!**

---

## 2️⃣ Deploy Frontend (UI Dashboard) to Netlify

Netlify hosts your interactive dark-mode web dashboard so you can access it from anywhere in the world on any device.

1. Go to **[Netlify.com](https://www.netlify.com/)** and log in.
2. Click **Add new site** ➔ **Import an existing project** (or drag and drop your built `/frontend/dist` folder).
3. If importing via Git, set the build settings:
   * **Base directory**: `frontend`
   * **Build command**: `npm run build`
   * **Publish directory**: `frontend/dist`
4. **Important**: Click on **Environment variables** in Netlify site settings and add:
   * **Key**: `VITE_API_URL`
   * **Value**: Your Render URL from Step 1 + `/api` (for example: `https://embedx-lead-engine-backend.onrender.com/api`)
5. Click **Deploy Site**!

---

## 🌟 What Happens Next?
* You can open your live Netlify website from your laptop, iPad, or mobile phone anywhere in the world.
* You can upload spreadsheets, check live metrics, and review email drafts.
* Meanwhile, your Render cloud backend will continuously process leads and dispatch Gmail outreach 24/7 in the background while your laptop is asleep!
