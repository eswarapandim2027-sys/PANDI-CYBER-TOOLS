# PANDI CYBER TOOLS
A browser-based cybersecurity and networking learning toolkit with Firebase Authentication.

## Login setup
- Google and Email/Password sign-in use Firebase Authentication.
- Create accounts with the Create account button (password minimum: 6 characters).
- In Firebase Console → Authentication → Settings → Authorized domains, add your deployed Vercel domain.
- Enable Google and Email/Password providers in Authentication → Sign-in method.

## Firestore
- Create a Firestore database.
- Open Firestore → Rules and publish the contents of firestore.rules.
- User activity is stored under users/{uid}/activity. Each user can read/create only their own activity records.
- Do not enable public read/write access.

## Deploy
This is a static site. Import this repository into Vercel (Framework Preset: Other; Build Command and Output Directory blank). If Vercel is connected, each commit triggers a deployment.

## Current tools
IPv4 subnet calculator, DNS-over-HTTPS lookup, local password strength estimator, SHA-256 generator, URL parser, JSON formatter/validator/minifier, Base64 encoder/decoder.

## Security notes
- Never commit Firebase service-account private keys or passwords.
- Restrict the Firebase Web API key to required APIs and authorized websites.
- Password strength checking runs locally; do not type a real password into a demo tool.
- DNS lookup sends queries to Cloudflare.
- Use tools only for authorized defensive learning.