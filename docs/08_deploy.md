# 8. Deployment and launch (InfinityFree)

> Status: **deployed** to https://nizhat.wuaze.com/ on 05.12.2026.

## 8.1 Steps
1. Create a free account at infinityfree.com (do not buy anything). Use a unique password + store it in a password manager. Never write it in this repo or in AI chats.
2. *Create Account* → choose a **free subdomain** (e.g. `nizhat-yussupzhanov.free.nf` / `.freedev.app`) → wait until the account is active.
3. Control panel → **SSL Certificates** → request the free certificate for the subdomain → wait until it is *Issued* and installed (can take up to an hour).
4. **File Manager** (or FTP with FileZilla, host/user from the panel) → open `htdocs/` → delete the default `index2.html` → upload **only**:
   `index.html interests.html projects.html 404.html .htaccess css/ js/ img/ video/`
   (not `docs/`, `tests/`, `node_modules/`, `submission/`, `package*.json`, `*.md`, `start-local.bat`).
5. Open `https://<subdomain>/` and check the padlock; open `http://<subdomain>/` → must redirect to HTTPS.
6. Run the deployed tests from the project folder: `BASE_URL=https://<subdomain> npm test` (PowerShell: `$env:BASE_URL="https://<subdomain>"; npm test`) → `docs/evidence/test-results-deployed.md`.
   Note: InfinityFree shows a short JavaScript "security check" page to new visitors/bots; if automated tests are blocked by it, record that as a hosting limitation and do the manual checks below.
7. Manual checks on the public URL (phone + laptop): every page in ҚАЗ/РУС/ENG, Kazakh letters, photo and screenshots load, menu on phone, skier animation, contact form opens mail app, 404 page (`/abc`), response headers (DevTools → Network).
8. Take screenshots (desktop + mobile, 3 languages) → `docs/evidence/screenshots/deployed-*.png`.
9. Tag and archive the release:
   ```bash
   git tag -a v1.0 -m "TSIS #01 release"
   git archive --format=zip -o release/tsis1-v1.0.zip v1.0
   git rev-parse --short HEAD     # final commit id → 04_Demo.txt
   git push origin main --tags
   ```

## 8.2 Launch record
| Item | Value |
|---|---|
| Public URL (HTTPS) | https://nizhat.wuaze.com/ |
| Hosting | InfinityFree free plan, free subdomain |
| Launch date | 05.12.2026 |
| Final commit | v1.0 = 67880ae (first launch); `v1.1` = 4bf597f (Alpine Winter redesign + evidence); final = the commit tagged `v1.2` (edited report, 06.12.2026) |
| Release tag / archive | `v1.0`, `v1.1`, `v1.2` / `release/htdocs-upload.zip` |
| Deployed test result | 17/17 on https://nizhat.wuaze.com (06.12.2026) → `evidence/test-results-deployed.md`; screenshots kk/ru/en, desktop + mobile → `evidence/screenshots/deployed-*.png` |

## 8.3 Known hosting limitations
- InfinityFree free plan: daily hit limits, possible short "security check" page (sets a technical cookie), no `mail()`, occasional slow first response.
- SSL certificate on free subdomains must be renewed by InfinityFree automatically; verify before the demo.
- Site text needs JavaScript; without JS a notice is shown.
