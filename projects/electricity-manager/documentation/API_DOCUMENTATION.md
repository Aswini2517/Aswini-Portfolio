# PHP API

Base URL: `http://localhost/smart-electricity-manager/backend/api.php`

All POST requests send JSON. PHP session cookies are used.

- GET `?action=me` — current session
- POST `?action=register` — name, email, password, meter_id
- POST `?action=login` — email, password
- POST `?action=logout`
- GET `?action=dashboard` — appliance summary and estimates
- GET `?action=appliances`
- POST `?action=add_appliance` — name, category, power_w, hours_per_day, quantity
- POST `?action=update_appliance` — same fields plus id
- POST `?action=delete_appliance` — id
- GET `?action=insights`
- POST `?action=save_budget` — monthly_kwh, alert_percent
- GET `?action=reports`
- GET `?action=admin_users` — admin only
- POST `?action=admin_tariff` — admin only; label, rate_per_kwh

Python AI service:
- GET `/health`
- POST `/forecast` — `{ "daily_kwh": [ ... at least 7 values ... ] }`
- POST `/anomaly` — same input
- POST `/recommendations` — `{ "appliances": [...], "rate_per_kwh": 7 }`
- GET `?action=alerts` — current user's alerts and notifications
- POST `?action=mark_alert_read` — id and type (`alert` or `notification`)
- POST `?action=mark_all_alerts_read` — mark all alerts and notifications read
- GET `?action=usage_history` — daily, weekly and monthly usage series
- GET `?action=savings_planner` — current summary, appliances and saved budget
- GET `?action=profile` — current user's profile
- POST `?action=update_profile` — name, email, meter_id

## WattWise AI Assistant

- `GET ?action=ai_conversations` — list the signed-in user's conversations.
- `POST ?action=ai_chat_new` — create a conversation.
- `GET ?action=ai_chat_history&conversation_id=ID` — retrieve messages for an owned conversation.
- `POST ?action=ai_chat_send` — send `{ "conversation_id": 1, "message": "..." }` to Gemini and store the reply.
- `POST ?action=ai_chat_delete` — delete `{ "conversation_id": 1 }` and its messages.

Gemini credentials are read only by PHP from `backend/config/config.php` (`gemini_api_key`) or the server environment (`GEMINI_API_KEY`). The default model is `gemini-2.5-flash`. Import `database/ai_chat_schema.sql` when upgrading an existing database.
