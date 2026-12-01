PIXORA Image Server - Render deployment

Files:
- server.js
- package.json
- public/index.html

Render setup:
1. Upload these files to a GitHub repository, keeping public/index.html inside the public folder.
2. Create a Render Web Service from the repo.
3. Build command: npm install
4. Start command: npm start
5. No environment variables are required. Optional BASE_URL can be set to the canonical URL (without trailing slash).
6. Deploy.

API:
POST https://YOUR-RENDER-URL/api/upload
Content-Type: multipart/form-data
Field name: image
Supported MIME: JPEG, PNG, WebP, GIF
Maximum size: 8 MB
Success JSON includes success:true and url.

Health endpoint: GET /api/health
Direct files: GET /images/<filename>

CORS is enabled for public API access from other origins. Public uploads can be abused; consider rate limiting, moderation and authentication before production use.

IMPORTANT STORAGE NOTE: files are stored on the service filesystem. On Render, this storage may be ephemeral unless you configure an appropriate persistent disk (if available on your plan) or external object storage. Redeploy/restarts can otherwise erase uploaded files.
