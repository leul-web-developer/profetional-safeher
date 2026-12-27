# SAFEHER

SAFEHER is a frontend-only React and JavaScript demonstration for women and youth empowerment.

The original static homepage remains at the repository root:

- `index.html`
- `styles.css`
- `app.js`

Do not modify or replace those files. The React/Vite application is in `frontend/`.

## Frontend features

- Demo registration and login for Super Admin, Admin, Mentor, and Student roles
- LocalStorage-persistent sessions and data
- Browser PBKDF2 password hashing with per-account salts
- Protected, role-based dashboards
- Learning and empowerment
- Scholarships and career opportunities
- Community and innovation
- Demonstration safety support requests
- Institutional management views
- Responsive navigation and profile editing

This is a browser demonstration, not production authentication or a secure reporting system.

## Run locally on Windows PowerShell

```powershell
Set-Location "C:\Users\leul\safe-her\frontend"
$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
npm install
npm test
npm run build
npm run dev
```

Open `http://127.0.0.1:5173`.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Super Admin | superadmin@safeher.demo | SafeHer123! |
| Admin | admin@safeher.demo | SafeHer123! |
| Mentor | mentor@safeher.demo | SafeHer123! |
| Student | student@safeher.demo | SafeHer123! |
