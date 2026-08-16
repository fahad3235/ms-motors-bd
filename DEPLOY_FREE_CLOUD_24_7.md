# 🌐 How to Keep M S Motors BD Online 24/7 Forever

You now have **TWO powerful methods** to keep the platform online permanently:

---

## ⚡ METHOD 1: Windows 24/7 Auto-Start Watchdog (Active & Ready)
Your local computer is already configured to keep the website and admin panel online automatically:
- **Startup Integration**: `MSMotors247.vbs` is placed in Windows Startup (`%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup`).
- **Silent Daemon**: Whenever Windows boots or restarts, `watchdog_msmotors.py` runs silently in the background.
- **Self-Healing**: If the server or tunnel ever crashes or disconnects, the watchdog automatically relaunches it within 2 seconds.
- **Live URL File**: The current active domain is always written into `c:\website\LIVE_PUBLIC_URL.txt`.

---

## ☁️ METHOD 2: 100% Free Cloud Hosting (Runs Even When PC is Turned Off)
If you want the website to stay online **24/7/365 in the cloud** without needing your computer turned on, you can host it on **Render.com** for free:

### Step 1: Create a GitHub Repository
1. Go to [github.com](https://github.com) and create a new repository called `ms-motors-bd`.
2. In your terminal (`c:\website`), run:
   ```bash
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/ms-motors-bd.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy to Render.com (100% Free)
1. Go to [render.com](https://render.com) and sign up / log in with GitHub.
2. Click **"New +"** -> **"Web Service"**.
3. Select your `ms-motors-bd` repository.
4. Render will automatically detect `Python 3` and use `python server.py`.
5. Click **"Create Web Service"**.

🎉 **Done!** Render gives you a permanent, free 24/7 HTTPS domain like:  
👉 `https://ms-motors-bd.onrender.com`  
👉 `https://ms-motors-bd.onrender.com/admin.html`

You can also connect your own custom domain (e.g. `www.msmotorsbd.com`) on Render for free with automatic SSL!
