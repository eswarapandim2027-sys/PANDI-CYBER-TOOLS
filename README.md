# PANDI CYBER TOOLS

A responsive, browser-based cybersecurity and networking learning toolkit.

## Included tools
- IPv4/CIDR subnet calculator
- DNS-over-HTTPS lookup (Cloudflare DNS)
- Local password strength estimator
- SHA-256 text hash generator (Web Crypto)
- URL parser
- JSON formatter/validator/minifier
- Base64 encoder/decoder

## Run locally (Windows 11)
1. Extract the ZIP file.
2. Open the extracted `pandi-cyber-tools` folder.
3. Double-click `index.html` to preview most tools.
4. For best results (Web Crypto/HTTPS APIs), run a local server:
   - Install Python 3 from https://www.python.org/downloads/
   - Open Command Prompt in this folder.
   - Run: `py -m http.server 8000`
   - Visit: http://localhost:8000

No npm install or paid service is required.

## Free deployment: Netlify
1. Create/sign in at https://app.netlify.com/
2. Choose **Add new site** → **Deploy manually**.
3. Drag the `pandi-cyber-tools` folder (the folder containing `index.html`) into the deploy area.
4. Netlify will provide a public HTTPS URL.
5. Optional: change the site name in **Site configuration** → **Domain management**.

Alternative: GitHub Pages
1. Create a public GitHub repository.
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the repository root.
3. Open **Settings** → **Pages**.
4. Select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.

## Important security limitations
- The sign-in screen is a demo-only local session stored in `sessionStorage`. It does not verify accounts, securely store passwords, or provide real user registration.
- There is no backend, database, admin panel, or server-side account system in this starter version.
- DNS lookup sends the requested domain and record type to Cloudflare's public DNS-over-HTTPS endpoint.
- Password checks run locally in your browser. Do not enter a real password; use a sample password.
- Use network and security tools only on systems you own or have explicit permission to assess.
- This app does not perform port scanning, exploitation, credential attacks, or unauthorized access.
