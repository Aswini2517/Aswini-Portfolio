# Installation guide

1. Install XAMPP, Node.js LTS, Python 3.10+ and VS Code.
2. Copy the `backend` directory to `C:\xampp\htdocs\smart-electricity-manager\backend`.
3. Copy `backend/config/config.example.php` to `backend/config/config.php`. Set host, port, database, username and password for your local MySQL.
4. Start Apache and MySQL in XAMPP.
5. Import `database/database.sql` in phpMyAdmin.
6. Run `npm install` and `npm run dev` from `frontend`.
7. Run `python -m venv .venv`, activate it, then `pip install -r requirements.txt` and `python app.py` from `ai-engine`.
8. Open the Vite development URL. Register a new account.

If XAMPP MySQL uses port 3308, set `port` to `3308` in `backend/config/config.php`.
