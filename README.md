# XUser Telegram bot

This bot uses Telegram long polling.

## Files
- bot.py — bot code
- requirements.txt — dependencies
- .env.example — example environment variable file

## Run
Install dependencies with `pip install -r requirements.txt`.
Set `BOT_TOKEN` as an environment variable, then run `python bot.py`.

For hosting, use a Background Worker, not a Static Site. Set BOT_TOKEN in the host's Environment Variables. Never upload a real bot token to GitHub.

Limitations: username validation checks syntax only, not real availability. The score is a readability heuristic, not a market price. The tracker stores a personal list only and does not monitor usernames or send alerts.
