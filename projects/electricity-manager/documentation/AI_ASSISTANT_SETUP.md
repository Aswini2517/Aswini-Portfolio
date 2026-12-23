# WattWise AI Assistant (Gemini)

The ninth authenticated sidebar page is **AI Assistant**. It uses Google's Gemini API through the PHP backend, so the API key is never sent to the React browser application.

## Capabilities
- Answers electricity and energy-consumption questions.
- Answers general questions, including education, maths, science, technology and programming.
- Uses the signed-in user's saved appliance profile and estimated energy summary when relevant.
- Maintains multi-turn context and stores conversations per user in MySQL.
- Supports new chats, opening previous chats, deleting conversations, suggested questions and copying responses.

## Setup
1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Open `backend/config/config.php` on your local PHP server.
3. Add these entries inside the returned PHP array (keep your existing database settings):

   ```php
   'gemini_api_key' => 'YOUR_GEMINI_API_KEY',
   'gemini_model' => 'gemini-2.5-flash',
   ```

4. In phpMyAdmin, select the `smart_electricity_manager` database and import `database/ai_chat_schema.sql` once. This creates `ai_conversations` and `ai_chat_messages`.
5. Ensure PHP cURL is enabled. In XAMPP, open the active `php.ini`, enable `extension=curl` (remove the leading semicolon if present), save, and restart Apache.
6. Start the frontend as usual (`npm install`, then `npm run dev`) and sign in. Open **AI Assistant** from the sidebar.

## Security and privacy
- Keep the Gemini API key only in the server-side `backend/config/config.php` or a server environment variable named `GEMINI_API_KEY`.
- Do not commit or publish the API key. Restrict the key in Google AI Studio where available and monitor its usage.
- Each conversation and message is scoped to the authenticated user ID. Users can delete their own conversations.
- Do not store highly sensitive personal information in chats. Google Gemini API data handling and retention are governed by Google's current terms and settings.

## Model and API
The default model is `gemini-2.5-flash`; change `gemini_model` in `backend/config/config.php` if you choose another model enabled for your API key. The backend calls Gemini's `models.generateContent` REST endpoint with conversation history and a system instruction.

## Troubleshooting
- **Gemini API key is not configured:** add the key to the server-side config file and restart Apache.
- **PHP cURL extension is required:** enable `extension=curl` in the PHP configuration used by Apache and restart it.
- **API key invalid / permission denied:** verify the key in Google AI Studio and that the Gemini API is available to the associated project.
- **Quota exceeded:** check project quota and billing/usage limits in Google AI Studio or Google Cloud.
- **Table not found:** import `database/ai_chat_schema.sql` into the same database configured in `backend/config/config.php`.
- **Network error:** confirm Apache/PHP can make outbound HTTPS requests to `generativelanguage.googleapis.com`.

The AI assistant requires an internet connection to reach Gemini. The rest of the local WattWise application can continue to run locally, but live AI responses are unavailable offline.
