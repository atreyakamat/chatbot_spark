# ActionBot

A chat assistant that does things instead of only answering. You ask in plain language, it works out which action you want, asks for anything missing, and runs it.

## What it can do

- Generate a resume.
- Fetch verified credentials.
- Fetch a public profile.

These three actions return sample data for now. They are the slots for real services.

## How it works

1. A language model (through OpenRouter) matches the message to an action.
2. If a detail is missing, the bot asks for it.
3. The matching endpoint runs and the reply goes back to the chat.

Conversations are kept in memory, so they are lost when the server restarts.

## Run it

```bash
npm install
npm start       # http://localhost:3000
```

| Variable | Needed | What it is |
|---|---|---|
| `OPENROUTER_API_KEY` | Yes | Your OpenRouter key |
| `OPENROUTER_MODEL` | No | Defaults to `openai/gpt-3.5-turbo` |
| `PORT` | No | Defaults to 3000 |

## Where things are

- `server/endpointRegistry.js`: the list of actions. Add new ones here.
- `server/intentRouter.js`: matches a message to an action.
- `server/executor.js`: runs the action.
- `public/chatWidget.js`: the chat window.
