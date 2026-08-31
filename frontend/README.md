# MindSense AI — Frontend

React 18 + Vite + Tailwind CSS frontend for the MindSense AI mental health
detection and support system. Talks to the Spring Boot backend at
`http://localhost:8082/api`.

## Setup

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:5173` by default — this matches the
CORS origin already configured on the backend (`SecurityConfig.java`). If you
change the Vite port, update the backend CORS config to match.

Make sure the Spring Boot backend is running on `localhost:8082` before
logging in — the app has no offline/mock mode.

## Structure

```
src/
├── api/axiosClient.js       Axios instance with JWT interceptor
├── context/AuthContext.jsx  Auth state (token/user), login()/logout()
├── pages/                   LoginPage, RegisterPage, DashboardPage,
│                             JournalPage, QuestionnairePage
├── components/               Navbar, Footer, ProtectedRoute, MoodCheckIn,
│                             RiskBadge, QuestionCard, and more
├── App.jsx                  Routes
└── main.jsx                 Entry point
```

## Notes

- JWT is stored in `localStorage` (key `mindsense_token`) — an accepted
  tradeoff for this academic prototype; production would use httpOnly
  cookies.
- `JournalPage` already tolerates extra fields (`predictedLabel`,
  `riskLevel`) on the `POST /api/journal` response — once the backend's
  AI service integration (Week 4) is live, the AI analysis badge will
  appear automatically with no frontend changes needed.
- `RiskBadge` is shared between questionnaire severity levels
  (Minimal/Mild/Moderate/Moderately Severe/Severe) and the future AI
  riskLevel values (LOW/MEDIUM/HIGH).
