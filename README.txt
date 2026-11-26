PIXORA SELF-HOSTED IMAGE SERVER

Requirements: Node.js 20+ recommended.

1. Extract this ZIP.
2. Open a terminal/command prompt in the extracted pixora-server folder.
3. Run: npm install
4. Run: npm start
5. Open http://localhost:3000 in your browser.

Uploads are stored in the ./uploads directory.
Accepted formats: JPEG, PNG, WEBP, GIF. Max file size: 8 MB.

For a publicly accessible server, deploy this folder to a VPS or Node-compatible host.
Set BASE_URL to your HTTPS domain (e.g. https://images.example.com) when running,
so links are generated with the intended domain. Example:
BASE_URL=https://images.example.com npm start

This is a starter server, not a fully hardened public hosting service. Before public deployment,
add abuse prevention/rate limiting, moderation, backups, quota controls, and a deletion system.
