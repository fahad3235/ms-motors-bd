import zipfile
import os

zip_path = 'ms-motors-bd-netlify.zip'
exclude_dirs = ['.git', '__pycache__', '.system_generated', 'data']
exclude_files = [zip_path, 'watchdog.log', 'LIVE_PUBLIC_URL.txt']

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk('.'):
        if any(ex in root for ex in exclude_dirs):
            continue
        for file in files:
            if file in exclude_files or file.endswith('.pyc'):
                continue
            full_path = os.path.join(root, file)
            rel_path = os.path.relpath(full_path, '.')
            zf.write(full_path, rel_path)

print(f"Created {zip_path} ({os.path.getsize(zip_path) / 1024:.1f} KB)")
