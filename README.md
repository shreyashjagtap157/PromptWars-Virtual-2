# CivicGuide — Frictionless Election Process Assistant

> **PromptWars Virtual 2** | Civic Tech & Accessibility Vertical

**Live Application**: [https://civicguide-609095350122.us-central1.run.app](https://civicguide-609095350122.us-central1.run.app)

CivicGuide is a smart, dynamic election process assistant designed to eliminate all barriers to civic engagement. By replacing mandatory account registration with high-performance browser-local persistence, CivicGuide provides a high-trust, account-free experience.

It guides users through exhaustive, region-specific election roadmaps (13 steps for India, 10 for USA) with Text-to-Speech accessibility and native multi-language support (English, Hindi, Marathi).

---

## 🏛️ Chosen Vertical

**Civic Tech & Information Access**

Navigating complex voting protocols is often the biggest hurdle to democratic participation. CivicGuide solves this through **"Frictionless Information Design"** — zero sign-ups, instant GPS-based localization, and exhaustive step-by-step verified roadmaps tailored to the user's exact jurisdiction.

---

## 🚀 The Approach: "Unified Full-Stack Container"

To minimize deployment complexity and maximize performance, CivicGuide uses a **Unified Mono-Container** architecture.

## Refined Architecture (v2.0)

CivicGuide has been upgraded from a basic mono-container to a **Decoupled, Data-Driven Architecture**:

- **Content Decoupling**: Election roadmaps are now managed via externalized JSON configurations (`roadmaps.json`), allowing for content updates without modifying core service logic.
- **Unified Observability**: Implemented a **Unified Health Check** system. The frontend `/api/health` endpoint now performs a heartbeat check on the backend service, ensuring true container-level health transparency.
- **Structured Traceability**: All requests are tagged with a unique `X-Request-Id` and logged using structured JSON (Winston) with GCP-specific severity levels, ready for **Google Cloud Logging**.
- **Type Safety**: Shared TypeScript interfaces ensure perfect synchronization between the Next.js frontend and Express backend.
- **Resilient Geolocation**: Integrated Google Maps Geocoding API with a persistent fallback engine to guarantee location-aware roadmaps regardless of API availability.

### 1. Architecture Logic
- **Gateway Layer**: Next.js 16 (Frontend) is the primary entry point. It handles SSR, static assets, and route rewrites.
- **Service Layer**: An Express.js (Backend) instance runs on `8080` in local development and on `3001` inside the provided container image.
- **Proxy Routing**: All requests to `/api/*` are transparently proxied by Next.js to the backend, keeping the client configuration simple.
- **Frictionless Persistence**: Instead of backend-driven auth, we utilize a persistent **Zustand Store** synced to `localStorage`. This ensures progress and preferences survive reloads without ever collecting PII (Personally Identifiable Information).

### 2. Multi-Language Engine
- **Native Localization**: Built-in translation dictionaries for English, Hindi, and Marathi.
- **Dynamic Guide Translation**: The roadmap engine fetches legal steps by region, which are then localized in real time on the client using the user's preferred language.
- **Localized Activity Logs**: Recent historical actions (Complete/Undo) are translated on the fly in the dashboard feed.

### 3. Performance Work
- **Shared guide cache**: The frontend deduplicates guide requests across the guide page, dashboard, and step timeline.
- **Static roadmap payloads**: The backend serves prebuilt guide data instead of reconstructing the same arrays on every request.
- **Translation caching**: Repeated translation requests are cached in memory to reduce external API calls.
- **Render slicing**: Client components subscribe only to the Zustand fields they need, reducing unnecessary rerenders.
- **Font loading**: Inter is loaded through `next/font`, eliminating an extra render-blocking stylesheet request.

### 4. API Hardening
- **Rate limiting**: Public and authenticated endpoints now have per-route request throttles to reduce abuse and protect external APIs.
- **Request validation**: Process, translation, and user update payloads are validated before they reach the service layer.
- **Request IDs and logs**: Each request gets a request ID and structured completion/error logging for easier debugging.
- **Security headers**: The backend adds common hardening headers and a stricter CORS allowlist.
- **Health endpoint**: A lightweight `/healthz` endpoint is available for uptime checks and deployment probes.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Exhaustive Guides** | 13-step Roadmap for India; 10-step for USA |
| **Account-Free Persistence** | Save progress locally without ever creating an account |
| **Activity Timeline** | Live localized feed of roadmap completions and reversals |
| **Undo / Revert** | Flexibility to manage roadmap status to correct mistakes |
| **Text-to-Speech** | Accessibility reader with region-aware voice selection |
| **GPS Geolocation** | Instant coordinate scanning to unlock legal workflows |
| **Triple-Locale Support** | Native translations for English, Hindi, and Marathi |
| **Premium UI** | High-contrast Dark/Light mode with clockwise progress visuals |

---

## ☁️ Google Services Integration

| Service | Usage |
|---------|-------|
| **Google Cloud Run** | Scalable hosting for the Unified Full-Stack container |
| **Google Cloud Build** | Multi-stage production pipeline compiling Next.js and TypeScript |
| **Cloud Billing** | Automated project linking for resource management |
| **Web Speech API** | Chrome-native TTS for inclusive accessibility |
| **Artifact Registry** | Secure container image management |

---

## 🛠️ Technical Implementation Details

- **Frontend**: Next.js 16, React 19, Tailwind CSS v4, Zustand (Persistence).
- **Backend**: Express 5, TypeScript, Swagger (API Discovery).
- **Build System**: Multi-stage Docker build with standalone Next.js output for a slim runtime image.
- **Efficiency**: Browser-side caching, backend in-memory caching, reduced rerenders, request-size limits, and stale fallback for guide data.
- **Reliability**: Backend rate limiting, request validation, request IDs, and health checks.

## ✅ Continuous Integration

- The repository includes a GitHub Actions workflow at [.github/workflows/ci.yml](.github/workflows/ci.yml) that installs both apps, runs the backend build, runs the frontend lint step, and builds the frontend on every push and pull request.

## ☁️ Deploy to Cloud Run

Run the deploy command from the repository root so Cloud Run builds the root `Dockerfile` and ships the current frontend/backend combo:

```bash
gcloud run deploy civicguide --source . --region us-central1 --project gen-lang-client-0949773976 --allow-unauthenticated --platform managed
```

If you deploy to another project or region, replace the `project` and `region` values accordingly.

---

## 🏁 How to Run Locally

1. **Install dependencies**:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
2. **Run in development**:
   ```bash
   # Terminal 1
   cd backend
   npm run dev

   # Terminal 2
   cd frontend
   npm run dev
   ```
   The frontend proxies `/api/*` to the backend automatically through [frontend/next.config.ts](frontend/next.config.ts).
3. **Run production builds locally**:
   ```bash
   cd backend && npm run build && npm start
   cd ../frontend && npm run build && npm start
   ```
   If the backend is hosted elsewhere, set `BACKEND_URL` before starting the frontend server.

---

**Built with pride for PromptWars Virtual 2.**

## Collaboration and licensing status

This repository has no root project licence at the reviewed revision. No general open-source permission to use, modify or redistribute the project should be inferred from its public availability. Until the owner selects and publishes an appropriate licence and contributor terms, please use issues for review and discussion only; do not submit code, documentation, assets or data intended for redistribution.

The current app provides election-process information. Contributions to roadmaps, translations, localization and accessibility require verifiable official-source citations, jurisdiction and effective-date metadata, and independent human review. Do not add unsupported election deadlines, eligibility rules, polling locations or voting procedures. See [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/LICENSING_STATUS.md](docs/LICENSING_STATUS.md).
