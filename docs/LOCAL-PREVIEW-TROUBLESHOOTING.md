# Local preview troubleshooting

The development homepage and category pages render their shell before requesting the catalogue. The catalogue request has a six-second server deadline; browser requests have a bounded timeout and explicit retry state. Production public catalogue pages still use SSR. No mock listings are substituted for unavailable data.

If the preview is stuck on the Nuxt loading screen:

1. Stop the server with Ctrl+C. In the existing repository folder (package.json and .env must be here), run:
   git branch --show-current
   git status --short
   git pull --ff-only origin marketplace/phase-1
   Remove-Item -Recurse -Force .nuxt,.output,node_modules/.vite,node_modules/.cache -ErrorAction SilentlyContinue
   npm.cmd run dev -- --host 127.0.0.1 --port 2016
2. Open http://localhost:2016/en and hard-refresh (Ctrl+F5).
3. In a second PowerShell window:
   curl.exe -sS -i --max-time 10 http://127.0.0.1:2016/api/health
   curl.exe -sS -i --max-time 12 http://127.0.0.1:2016/api/marketplace
4. If health fails, the local Nuxt process, compilation or port is the problem. Check the first terminal error and actual listening port. If health returns catalogueConfigured:false, the .env file is missing its public URL or key. If health works but catalogue fails, check the network, Supabase project and public key, and leave new marketplace flags false unless the staging schema has been installed. Never share the key or .env contents in error reports.
5. If the page still fails with both endpoints healthy, open browser developer tools (F12 > Console) and capture the first red error. Run npm.cmd run build to reveal compilation errors, without changing the database.

Use Node 22.12+ in the 22.x series. If dependencies are missing or npm reports an incompatible installation, run npm.cmd ci before starting again. Do not delete the repository, local changes or .env.

This patch was statically reviewed; it has not been run against the Windows development server.
