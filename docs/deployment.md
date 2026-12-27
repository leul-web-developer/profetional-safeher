# Frontend-only development and deployment

## Windows PowerShell

Node.js 20 or later is required.

```powershell
Set-Location "C:\Users\leul\safe-her\frontend"
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
npm install
npm test
npm run build
npm run dev
```

Vite is available at `http://127.0.0.1:5173`.

## Production preview

```powershell
npm run preview
```

No database, SMTP provider, API server, Cloudinary account, or environment secret is required.

## Static hosting

Build output is generated in `frontend/dist/`. The host must rewrite unknown routes to `index.html` for React Router BrowserRouter routes.
