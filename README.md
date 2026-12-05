# JobPortal

JobPortal is a responsive HTML/CSS/vanilla JavaScript job board with a Python Flask backend. PostgreSQL is hosted by Supabase; Flask connects directly to the database using a private connection string in `.env`. No database password or service-role key is sent to the browser.

## Connect your Supabase project

1. Create a project at [supabase.com](https://supabase.com/) and wait until its database is ready.
2. Open **SQL Editor → New query** in your Supabase dashboard. Open `database/jobportal.sql` in a text editor, copy all its contents into the query, and click **Run**. This creates the `users`, `jobs`, `applications`, and `ai_match_runs` tables and six example jobs.
3. In Supabase, open **Project Settings → Database → Connection string**. Select the URI format. Copy the URI and replace its password placeholder with your database password. For networks without IPv6 support, use the Supabase **Session pooler** connection string instead of the direct connection.
4. In PowerShell, from this project folder, create your local environment file:

   ```powershell
   Copy-Item .env.example .env
   ```

5. Edit `.env`. Set `SUPABASE_DB_URL` to the connection URI from Supabase and set `FLASK_SECRET_KEY` to a private random value. Generate one with:

   ```powershell
   python -c "import secrets; print(secrets.token_hex(32))"
   ```

   To enable **AI Job Match**, also set `OPENAI_API_KEY` to an API key from your OpenAI Platform account. The key stays in this server-side `.env`; never add it to HTML or JavaScript. You can set `OPENAI_MODEL` to a model available to your API account. AI requests may have usage costs.

   Do not commit `.env` or paste the database password into HTML or JavaScript.

If the page says `Supabase is not connected yet`, this means `.env` is missing or `SUPABASE_DB_URL` is blank. The packages may install and Flask may start without it, but database-backed features such as registration and job listings will return an error until you add the real URI and restart Flask. The example URI is only a template; it cannot connect until you replace the project reference and password.

## Install and run locally

In PowerShell, change to the project directory, then run:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python backend\app.py
```

If PowerShell blocks activation, run these commands instead:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe backend\app.py
```

Open [http://127.0.0.1:5000/](http://127.0.0.1:5000/). `GET /api/health` confirms the Supabase PostgreSQL connection. Keep the Flask terminal open while using the site.

## Features

- Registration, login, logout, Werkzeug password hashes, and Flask sessions.
- `GET /api/jobs` supports `title`/`search`, `location`, `category`, and `sort` (`newest`, `salary_high`, `salary_low`); `GET /api/jobs/<id>` loads job details.
- `POST /api/applications` requires a signed-in user and accepts name, email, phone, job ID, PDF/DOC/DOCX resume (up to 5 MB), and optional cover letter.
- `GET /api/my-applications` returns only the signed-in user's applications.
- Admin job management: `POST /api/jobs`, `PUT /api/jobs/<id>`, and `DELETE /api/jobs/<id>` require an admin session. Delete deactivates a listing while retaining application references.
- AI Job Match compares a signed-in user’s skills and goals with active jobs in Supabase, returns up to five ranked suggestions, and saves each run in `ai_match_runs`. Run the updated `database/jobportal.sql` in Supabase to create that table. The user-entered profile is sent to OpenAI for matching and saved with the match history.

New accounts are regular users. To grant dashboard access, register your account first, then run this in the Supabase SQL Editor (replace the email):

```sql
UPDATE public.users SET role='admin' WHERE email='your-admin@example.com';
```

Sign out and in again. Open `/pages/admin.html` to create, edit, or deactivate listings.

## Test checklist

1. Check `/api/health` reports `database: connected`.
2. Register, sign out, sign in with the same email and password, and sign out again. The `password_hash` column contains a Werkzeug hash, never the original password.
3. Search and filter sample jobs in Find Jobs; inspect `/api/jobs` and `/api/jobs/<id>`.
4. Sign in and apply with a supported resume. Check the success notice, `uploads/`, and the `applications` table.
5. Check `/api/my-applications` while signed in; while signed out it should return 401.
6. Promote a test user to admin, sign in again, publish a job from the dashboard, and confirm it appears in Find Jobs and `public.jobs`. Test edit/delete; verify a normal user receives 403 on job write APIs.

If `/api/health` fails, confirm the Supabase project is active, the URI in `.env` is complete and has the correct URL-encoded password, and your network permits the selected Supabase connection. Run `database/jobportal.sql` in the Supabase SQL Editor if tables are missing.
