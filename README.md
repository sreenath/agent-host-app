# Tony & Guy Salon — AI Agent Host App

This is a premium, high-end Single Page Application (SPA) frontend designed to demonstrate the **Book & Bill Agent** for the Google Kaggle Capstone project. It serves as a visual mock website and chat runner host for a salon booking assistant.

- **Agent Repository**: [Book & Bill Agent (GitHub)](https://github.com/sreenath/book-and-bill)
- **Kaggle Capstone Writeup**: [Book & Bill Agent Writeup (Kaggle)](https://www.kaggle.com/competitions/vibecoding-agents-capstone-project/writeups/book-and-bill-agent)

---

## 🚀 Overview

The host app represents the website for **Tony & Guy Salon** (a premium salon brand) built with a modern, dark-luxury aesthetic. It features:
- **Luxury Visual Design**: Charcoal/Deep Off-Black colors, gold/bronze accents, elegant serif typography, smooth hover transitions, and glassmorphic card elements.
- **Full Booking & Invoice Assistant**: A floating chat widget in the bottom-right corner that allows clients to book appointments with stylists and receive structured PDF pricing invoices.
- **Dual-Mode System**:
  - **Online Mode**: Communicates directly with the Book & Bill agent server running locally.
  - **Mock / Offline Fallback Mode**: If the backend is not running, the application gracefully switches to a local simulation mode. This allows users to preview the exact conversation flows, service listings, scheduling interactions, and invoices completely offline.

---

## 🛠️ Technical Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Vanilla CSS (Premium Custom Design System Tokens in `src/index.css` and `src/App.css`)
- **Testing**: Vitest (Unit testing the API connection and fallback layers)
- **Linter**: Oxlint (High-performance JS/TS linter)

---

## ⚙️ Configuration & Connection Architecture

The application communicates with the local Google Agent Development Kit (ADK) server.

### Session & API endpoints
The app relies on `src/services/agentService.ts` to manage communication with the agent:
1. **Host URL**: `http://localhost:8000` (default for the local ADK server run command).
2. **Session Creation**:
   - **Method**: `POST`
   - **Endpoint**: `http://localhost:8000/apps/book_and_bill_agent/users/{userId}/sessions`
   - This endpoint initializes or retrieves a session for the client.
3. **Execution Endpoint**:
   - **Method**: `POST`
   - **Endpoint**: `http://localhost:8000/run`
   - **Payload**:
     ```json
     {
       "appName": "book_and_bill_agent",
       "userId": "user_xxxxxx",
       "sessionId": "session-xxxxxx",
       "newMessage": {
         "role": "user",
         "parts": [{ "text": "I want to book a haircut with Bob on Friday at 2 PM" }]
       }
     }
     ```
   - **Response Handling**: The application parses the returned array of execution events, filtering and rendering the texts authored by the agent model and its sub-agents.

### State Persistence
- The client generates a unique `agent_user_id` and caches it in the browser's `localStorage` so that the chat history and context remain stable across page reloads.

---

## 🏃 Running Instructions

Follow these steps to set up and run the frontend:

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (version 18+ recommended) and `npm` installed.

### 2. Install Dependencies
Run the following command from the root directory of this repository:
```bash
npm install
```

### 3. Run the Development Server
Start the local Vite development server:
```bash
npm run dev
```
By default, the website will be available at **`http://localhost:5173`**.

### 4. Connect to the Live Agent (Optional)
To use the live AI capabilities, make sure you have the [Book & Bill Agent Backend](https://github.com/sreenath/book-and-bill) cloned, configured (with your Gemini API key), and running locally:
```bash
# In the book-and-bill directory
npm install
npm run dev
```
Once the backend is listening on `http://localhost:8000`, the frontend chat widget will automatically establish a connection, switching from **Demo Mode** to **Online Mode**.

---

## 🧪 Development & Quality Control

### Unit Tests
The project contains unit tests verifying the connection services, payload structures, and mock fallback handlers.
```bash
npm run test
```

### Linting
To check for code style issues using Oxlint:
```bash
npm run lint
```

### Build & Production Preview
To generate a production build:
```bash
npm run build
```
To run the production build locally:
```bash
npm run preview
```
