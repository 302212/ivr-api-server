
# Gemini Yemot IVR

AI telephone assistant for Yemot Hamashiach.

## Features

- Google Gemini 2.5 Flash
- Hebrew voice recognition through Yemot
- Google Cloud Text-to-Speech
- Male Hebrew voice
- Conversation history using PostgreSQL
- Render deployment

## Required environment variables

- GEMINI_API_KEY
- GOOGLE_CREDENTIALS_JSON
- GOOGLE_VOICE
- YEMOT_TOKEN
- DATABASE_URL

## Start

npm install
npm start

## Health check

GET /health

## IVR endpoint

GET or POST /ivr
