# Tony & Guy Saloon Mockup Website Specification

This specification documents the requirements, design, and implementation details for the Tony & Guy Saloon dummy website and AI Agent chat host application. Any AI agent should be able to regenerate this application based on this spec.

---

## 1. Project Overview

- **Business Name**: Tony & Guy Saloon (Premium Branded Hair & Styling Salon)
- **Goal**: Create a high-end, stylish, single-page application (SPA) that showcases the salon's services, stylists, and integrates a chat widget on the bottom right.
- **AI Agent Integration**: The chat widget connects to a separate AI Agent built using the Google Agent Development Kit (ADK) in the `book-and-bill` project.

---

## 2. Technical Stack

- **Framework**: React 19 (TypeScript)
- **Build Tool**: Vite
- **Styling**: Vanilla CSS (no Tailwind, using customized luxury design system tokens)
- **Testing**: Vitest for Unit Testing the API and state communication layer (TDD)
- **Deployment**: Local dev server (port 5173 by default)

---

## 3. Visual & Design System

The visual design follows the **"Modern Luxury Noir"** design system.

### Color Palette
- **Primary Background**: Charcoal / Deep Off-Black (`#121212`, `#1e1e1e`)
- **Accent Color**: Metallic Gold / Warm Bronze (`#d4af37`, `#c5a059`)
- **Secondary Accents**: Soft White (`#f5f5f5`) and muted grey (`#8e8e8e`)
- **Card Styling**: Transparent dark overlay with thin gold borders and a subtle glassmorphism backdrop filter (`backdrop-filter: blur(10px)`).

### Typography
- **Headings**: Elegant Serif (e.g., Playfair Display or local fallback Serif)
- **Body Text**: Clean Sans-Serif (e.g., Inter or local fallback Sans-Serif)

### UI Polish
- **Hover Transitions**: Smooth transitions (`all 0.3s ease`) on buttons and cards.
- **Glassmorphism**: Elegant card borders with a golden linear gradient.
- **Animations**: Soft fade-in for section elements on load.

---

## 4. Page Architecture & Sections

The SPA consists of a single landing page divided into the following sections:

### 4.1. Navigation Header
- Branded logo: "Tony & Guy" in serif typography with a golden monogram symbol.
- Links: `Home`, `Services`, `Stylists`, `Contact`.
- Responsive layout supporting clean mobile collapsing.

### 4.2. Hero Section
- Dynamic premium background banner image.
- High-end typography overlay: "Sculpting Your Identity. Masterful Styling for the Modern Individual."
- Primary Action Call-to-Action (CTA) button: "Book Appointment". When clicked, this button automatically opens/expands the floating AI Chat Widget.

### 4.3. Services Menu
- Grid of service cards:
  1. **Haircut & Styling**: $35
  2. **Hair Coloring**: $85
  3. **Manicure**: $25
  4. **Pedicure**: $40
  5. **Facial & Skin Care**: $60
- Each service includes a description and a starting price.

### 4.4. Stylists / Creative Team
- List of elite stylists matching the `book-and-bill` agent business config:
  - **Alice Smith**: Specialist in Haircut & Styling, Hair Coloring.
  - **Bob Jones**: Specialist in Haircut & Styling.
  - **Charlie Brown**: Specialist in Manicure, Pedicure, Facial & Skin Care.
- Styled cards with stylist photos, names, and specialties.

### 4.5. Contact & Location
- Details: Address, opening hours (matching agent rules: Monday–Sunday, 9:00 AM – 6:00 PM).
- Mock map container styled with a dark luxury filter.

---

## 5. Floating AI Chat Widget

The core functional component is the floating chat window situated in the bottom-right corner.

### 5.1. Visual Layout
- Floating circular button containing a chat message bubble icon (black icon on a metallic gold background).
- Clicking the button toggles a sleek chat container.
- Chat container layout:
  - Header: Salon name, "AI Assistant", and status indicator (Online / Mock Mode).
  - Body: Scrollable message list with separate bubble styling for User (gold/dark text) and Agent (grey glassmorphism/white text).
  - Footer: Input text field and a gold send icon button.

### 5.2. API Integration & Protocol
The client interacts with the local Google ADK Agent server running on `http://localhost:8000`:

1. **Session Lifecycle**:
   - **Endpoint**: `POST http://localhost:8000/apps/book_and_bill_agent/users/:userId/sessions`
   - Path variables: `appName` = `book_and_bill_agent`, `userId` = `test_user` (or dynamic uuid).
   - Expected response: A session object containing `id` (e.g. `{"id": "session-123", "events": []}`).

2. **Sending Messages**:
   - **Endpoint**: `POST http://localhost:8000/run`
   - Request Body:
     ```json
     {
       "appName": "book_and_bill_agent",
       "userId": "test_user",
       "sessionId": "session-123",
       "newMessage": {
         "role": "user",
         "parts": [{ "text": "I want to book an appointment with Alice" }]
       }
     }
     ```
   - Response: An array of events returned by the agent. The client must loop through events and display parts from events whose role is `model` or author is `book_and_bill_agent` (or child agents like `appointment_agent`, `invoice_quote_agent`).

### 5.3. Mock / Offline Fallback Mode
If the local ADK server is not running or returns a connection error:
- The widget switches into **"Mock Mode"** (visual status badge turns amber: "Demo Mode").
- A mock service intercepts queries and simulates typing effects, yielding responses:
  - Greet on session open: "Welcome to Tony & Guy Saloon! I am your AI assistant. I can help you book appointments, list services, check availability, or create invoices. What can I do for you today?"
  - If user mentions "book", "appointment", "alice", "bob", "charlie", or "haircut": responds with realistic booking flow steps (asking for service, date/time, customer name, and confirming details).
  - If user asks for invoices/billing: responds with a mock invoice creation and links to download a sample invoice PDF.

---

## 6. TDD Test Plan (Vitest)

Unit tests in `src/__tests__/agentService.test.ts` will verify the following:
1. **API Service Initialization**: Verifies session ID generation.
2. **Session Creation**: Mocks `fetch` to verify the client correctly posts to the session endpoint.
3. **Message Dispatch**: Mocks `fetch` to verify it sends requests in the correct ADK JSON structure and returns agent text events.
4. **Fallback Mechanism**: Mocks a connection failure (e.g. `fetch` rejecting with `TypeError: Failed to fetch`) and asserts that the service correctly switches to mock mode and returns simulated responses.
