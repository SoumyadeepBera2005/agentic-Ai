# Deployment Guide - Agentflow_AI

This guide provides step-by-step instructions for pushing your repository to GitHub and deploying your full-stack platform:
- **Backend (Express + Socket.IO + MongoDB)** ➔ **Render**
- **Frontend (Next.js)** ➔ **Vercel**

---

## 🛠️ Step 1: Git Repository Setup

If you haven't initialized Git yet, run these commands in your project root (`d:\Downloads\my project`):

```bash
# 1. Initialize Git repository
git init

# 2. Add all files (the .gitignore will protect your .env files and node_modules)
git add .

# 3. Commit files
git commit -m "Initial commit - Agentflow_AI platform"

# 4. Link to your GitHub repository (replace with your repo URL)
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/agentflow-ai.git
git push -u origin main
```

---

## 🖥️ Step 2: Deploy Backend to Render

1. Log in to [Render](https://render.com/).
2. Click **New +** ➔ **Web Service**.
3. Connect your GitHub account and select your `agentflow-ai` repository.
4. Configure the Web Service details:
   - **Name**: `agentflow-backend` (or your choice)
   - **Region**: Select your preferred region (e.g., Oregon / Frankfurt / Singapore)
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node src/index.js`
   - **Instance Type**: `Free`

5. Scroll down to **Environment Variables** and add the following keys:

| Key | Value / Example |
| :--- | :--- |
| `MONGODB_URI` | `mongodb+srv://<user>:<password>@cluster.mongodb.net/agentflow_ai?appName=agenticAi` |
| `JWT_SECRET` | `your_super_secret_jwt_key_2026` |
| `JWT_EXPIRES_IN` | `7d` |
| `CREDENTIAL_ENCRYPTION_KEY` | `your_32byte_credential_encryption_key!` |
| `CLIENT_URL` | `https://your-app-name.vercel.app` *(update after Vercel deployment)* |
| `OPENROUTER_API_KEY` | *(your key if available)* |
| `GEMINI_API_KEY` | *(your key if available)* |
| `NODE_ENV` | `production` |

6. Click **Create Web Service**.
7. Wait for Render to build and deploy. Once live, copy your Render backend URL (e.g. `https://agentflow-backend.onrender.com`).

---

## 🌐 Step 3: Deploy Frontend to Vercel

1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New...** ➔ **Project**.
3. Import your `agentflow-ai` repository from GitHub.
4. Configure Project Settings:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: Click **Edit** and select `client`
5. Expand **Environment Variables** and add:

| Key | Value |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `https://agentflow-backend.onrender.com/api` |
| `NEXT_PUBLIC_SOCKET_URL` | `https://agentflow-backend.onrender.com` |

*(Replace `https://agentflow-backend.onrender.com` with your actual Render URL from Step 2).*

6. Click **Deploy**.
7. Once deployment finishes, Vercel will give you a live production URL (e.g. `https://agentflow-ai.vercel.app`).

---

## 🔄 Step 4: Final CORS & Socket.IO Sync

1. Copy your live Vercel URL (e.g. `https://agentflow-ai.vercel.app`).
2. Go back to your Render Dashboard ➔ **`agentflow-backend`** service ➔ **Environment**.
3. Update `CLIENT_URL` to match your Vercel URL:
   ```env
   CLIENT_URL=https://agentflow-ai.vercel.app
   ```
4. Click **Save Changes** (Render will automatically re-deploy).

---

## 🎉 Done!
Your full-stack AI Operations Automation Platform is now live in production:
- **Web Console**: `https://agentflow-ai.vercel.app`
- **API Health Check**: `https://agentflow-backend.onrender.com/api/health`
