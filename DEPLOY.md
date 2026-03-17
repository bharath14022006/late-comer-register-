# Deployment Guide

## Option 1: Deploy to Vercel (Easiest - Free)

### Prerequisites
- Node.js installed (download from https://nodejs.org)
- A GitHub/GitLab/Bitbucket account (free)

### Steps to Deploy

#### Method A: Using the deploy script (Windows)
1. Open Command Prompt in this folder
2. Run: `deploy.bat`
3. Login to Vercel when prompted
4. Follow the on-screen instructions
5. You'll get a live URL like: `https://your-project.vercel.app`

#### Method B: Manual Deployment

1. **Install Vercel CLI globally:**
   
```
bash
   npm install -g vercel
   
```

2. **Deploy to Vercel:**
   
```
bash
   vercel --prod
   
```

3. **Login with your Vercel account** when prompted

4. **Follow the setup wizard:**
   - Set up and deploy? `Y`
   - Which scope? `[your username]`
   - Link to existing project? `N`
   - Project name: `late-comer-system` (or any name)
   - Directory? `.`
   - Want to modify settings? `N`

5. **Get your live URL!** 🎉

---

## Option 2: Deploy Frontend Only (Netlify - Free)

1. Go to https://app.netlify.com
2. Drag and drop the `frontend` folder
3. Get your live URL!

---

## Option 3: Deploy Backend to Render/Railway/Vercel

The backend is a Spring Boot Java application. For deployment:

### Option 3a: Deploy Backend to Railway
1. Go to https://railway.app
2. Connect your GitHub repository
3. Add a new project → Deploy from GitHub repo
4. Set environment variables:
   - `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`
5. Deploy!

### Option 3b: Deploy Backend to Render
1. Go to https://render.com
2. Create Web Service
3. Connect your GitHub repository
4. Build Command: `./mvnw package` or `mvn spring-boot:run`
5. Set environment variables for MySQL

---

## Important: Connecting Frontend to Backend

After deployment, you need to update the API URL in `frontend/index.html`:

```
javascript
// Change this line:
const API_BASE_URL = "http://localhost:8080/api";

// To your backend URL:
const API_BASE_URL = "https://your-backend-url.com/api";
```

---

## Quick Deploy Command (One-Line)

If you have Node.js installed, run this in the project folder:

```
bash
npm install -g vercel && vercel --prod
```

---

## Need Help?

- Vercel Docs: https://vercel.com/docs
- Render Deployment: https://render.com/docs
- Railway Deployment: https://docs.railway.app

---

**Note:** This is a full-stack app. For the login to work, you need BOTH:
1. Frontend deployed (the UI)
2. Backend deployed (the API + MySQL database)

Default login: `admin` / `password123`
