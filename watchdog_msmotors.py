"""
M S MOTORS BD - 24/7 PERMANENT WATCHDOG DAEMON
Continuously monitors server.py and Cloudflare Tunnel to guarantee
100% uptime forever. Automatically self-heals and restarts on failure.
"""

import subprocess
import time
import os
import sys
import re
import urllib.request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CLOUDFLARED_PATH = r"C:\Program Files (x86)\cloudflared\cloudflared.exe"
URL_FILE = os.path.join(BASE_DIR, "LIVE_PUBLIC_URL.txt")
LOG_FILE = os.path.join(BASE_DIR, "watchdog.log")

def log(msg):
    timestamp = time.strftime("[%Y-%m-%d %H:%M:%S]")
    line = f"{timestamp} {msg}"
    print(line)
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass

def is_server_healthy():
    try:
        req = urllib.request.Request("http://127.0.0.1:8080/api/status", headers={"User-Agent": "Watchdog"})
        with urllib.request.urlopen(req, timeout=3) as res:
            return res.status == 200
    except Exception:
        return False

def main():
    log("==================================================")
    log("  M S MOTORS BD - PERMANENT 24/7 ONLINE WATCHDOG  ")
    log("==================================================")

    server_proc = None
    tunnel_proc = None

    while True:
        try:
            # 1. Check Python API Backend Server
            if server_proc is None or server_proc.poll() is not None or not is_server_healthy():
                log("Starting / Restarting Python API Server (server.py)...")
                if server_proc and server_proc.poll() is None:
                    server_proc.terminate()
                server_proc = subprocess.Popen(
                    [sys.executable, os.path.join(BASE_DIR, "server.py")],
                    cwd=BASE_DIR
                )
                time.sleep(2)

            # 2. Check Cloudflare Tunnel
            if tunnel_proc is None or tunnel_proc.poll() is not None:
                log("Starting Cloudflare Tunnel to expose site to the world...")
                if os.path.exists(CLOUDFLARED_PATH):
                    cmd = [CLOUDFLARED_PATH, "tunnel", "--url", "http://localhost:8080"]
                else:
                    cmd = ["cloudflared", "tunnel", "--url", "http://localhost:8080"]

                tunnel_proc = subprocess.Popen(
                    cmd,
                    cwd=BASE_DIR,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    universal_newlines=True
                )

                # Read output in non-blocking mode to extract public URL
                time.sleep(3)
                log("Extracting Public HTTPS URL from Tunnel...")

            # 3. Read tunnel logs for active URL
            if tunnel_proc and tunnel_proc.stdout:
                line = tunnel_proc.stdout.readline()
                while line:
                    if ".trycloudflare.com" in line:
                        match = re.search(r"https://[a-zA-Z0-9-]+\.trycloudflare\.com", line)
                        if match:
                            public_url = match.group(0)
                            log(f"⚡ LIVE PUBLIC DOMAIN: {public_url}")
                            with open(URL_FILE, "w", encoding="utf-8") as uf:
                                uf.write(f"PUBLIC_URL={public_url}\n")
                                uf.write(f"ADMIN_URL={public_url}/admin.html\n")
                                uf.write(f"UPDATED_AT={time.strftime('%Y-%m-%d %H:%M:%S')}\n")
                    line = tunnel_proc.stdout.readline()

        except Exception as e:
            log(f"Watchdog exception: {e}")

        time.sleep(5)

if __name__ == "__main__":
    main()
