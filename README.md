# MindMate - AI Wellness Companion

Your daily wellness companion for stress, sleep, relationships, and personal growth.

---

## Table of Contents

- [What Is MindMate](#what-is-mindmate)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Screens & Flows](#screens--flows)
- [AI System](#ai-system)
- [State Management](#state-management)
- [Database Schema](#database-schema)
- [How To Run](#how-to-run)
- [How To Build](#how-to-build)
- [Configuration](#configuration)

---

## What Is MindMate

MindMate is a cross-platform mobile app (Android + iOS) built with **Expo** that helps people track their mood, manage stress, and improve their wellbeing through:

- **Daily mood check-ins** with AI-powered personalized responses
- **Interactive wellness exercises** (breathing, journaling, gratitude, stress relief)
- **An AI chat companion** powered by NVIDIA's Mistral Large model
- **Voice interaction** — speak to the AI and hear it talk back
- **Weekly mood insights** with pattern detection and actionable tips
- **A community feed** where users share anonymously and support each other

The app is **not** focused on a single niche — it covers all aspects of life: work stress, sleep, relationships, loneliness, anxiety, motivation, personal growth, health habits, and more.

---

## Key Features

### Daily Check-in (60 seconds)
- Mood selector (1-5) with visual icons
- Stress level indicator (None to Critical)
- Optional free-text notes
- Saves instantly — AI response delivered asynchronously
- One check-in per day to encourage consistency

### AI Chat Companion
- Powered by **NVIDIA NIM API** using `mistral-large-3-675b-instruct-2512`
- Remembers conversation context (last 10 messages)
- Personalized based on user's wellness goals and interests
- **Text-to-Speech** — tap the speaker icon to hear the AI read its response aloud
- Quick-start suggestions for common situations
- Typing indicator animation

### Interactive Exercises (10 total)

| Exercise | Type | Description |
|---|---|---|
| Box Breathing | Breathing | Animated circle expands/shrinks with inhale-hold-exhale-hold cycle. 3 cycles per session. |
| Gratitude Garden | Gratitude | Write 3 things you're grateful for. Flowers bloom as you fill them. |
| Mood Journal | Journal | Free-write with word counter. No rules, no judgment. |
| Stress Ball Squeeze | Interactive | Tap-to-squeeze game with haptic feedback. 20 taps to release tension. |
| 5-4-3-2-1 Grounding | Guided | Step-by-step sensory exercise to anchor you in the present moment. |
| Body Scan Relaxation | Guided | Progressive relaxation from head to toe. |
| Positive Affirmations | Interactive | Read empowering statements. Tap hearts for ones that resonate. |
| Worry Dump | Interactive | Write worries, then tap to release them (visual fade + strikethrough). |
| Progressive Muscle Relax | Guided | Tense and release each muscle group systematically. |
| Mindful Walk | Guided | Guided walking meditation — notice everything around you. |

Each exercise starts with an **intro screen** explaining benefits, tips, and what to expect before the user begins.

### Weekly Overview (Dashboard)
- **Line chart** showing last 7 days of mood data
- Stats: total check-ins, average mood, trend direction
- **Weekly insight** — AI analyzes mood patterns and gives one personalized tip

### Community
- Anonymous posting for a safe space
- Like and reply system
- Compose screen with anonymous toggle
- Pre-populated with sample posts for new users

### Profile
- View/edit wellness goals
- Manage interests (Meditation, Journaling, etc.)
- Trial status and plan info
- Sign out

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Expo SDK 54 (managed workflow) |
| **Language** | TypeScript |
| **Navigation** | Expo Router (file-based routing) |
| **State** | Zustand (lightweight stores) |
| **AI Backend** | NVIDIA NIM API — Mistral Large 3 675B |
| **Database** | Supabase (PostgreSQL with Row-Level Security) |
| **Voice** | `expo-speech` (TTS) + `expo-av` (audio recording) |
| **Charts** | `react-native-chart-kit` (line charts) |
| **Animations** | `react-native-reanimated` + `Animated` API |
| **Haptics** | `expo-haptics` |
| **Gradients** | `expo-linear-gradient` |
| **Safe Areas** | `react-native-safe-area-context` |
| **Icons** | `@expo/vector-icons` (Ionicons) |

---

## Project Structure

```
MindMate/
├── app/                              # Expo Router screens (file-based routing)
│   ├── _layout.tsx                   # Root layout with SafeAreaProvider + theme
│   ├── (auth)/                       # Auth group (no tabs, no header)
│   │   ├── _layout.tsx               # Auth stack layout
│   │   ├── index.tsx                 # Sign in screen
│   │   └── signup.tsx                # 3-step onboarding (account → goals → interests)
│   ├── (tabs)/                       # Main app with bottom tabs
│   │   ├── _layout.tsx               # Tabs layout with 5 tab bar icons
│   │   ├── index.tsx                 # Home / Dashboard (mood chart, stats, insights)
│   │   ├── checkin.tsx               # Daily mood check-in screen
│   │   ├── exercises.tsx             # Exercise list + all 10 interactive exercises
│   │   ├── chat.tsx                  # AI chat with TTS and voice input
│   │   ├── community.tsx             # Anonymous community feed
│   │   └── profile.tsx               # User profile, goals, interests, sign out
├── src/
│   ├── components/                   # Reusable UI components
│   │   ├── Button.tsx                # Primary/secondary/outline buttons with loading
│   │   ├── Card.tsx                  # Elevated card with shadow
│   │   └── MoodSelector.tsx          # Mood emoji picker + stress level selector
│   ├── data/
│   │   └── exercises.ts              # 10 exercise definitions with metadata
│   ├── services/
│   │   ├── ai.ts                     # NVIDIA API client (mood response, chat, insights)
│   │   └── supabase.ts               # Supabase client with lazy initialization
│   ├── stores/                       # Zustand state stores
│   │   ├── userStore.ts              # Auth, user profile, trial management
│   │   ├── moodStore.ts              # Mood entries, weekly stats, trend calculation
│   │   └── chatStore.ts              # Chat messages, send/receive, clear
│   ├── types.ts                      # TypeScript interfaces (User, MoodEntry, etc.)
│   ├── theme.ts                      # Color palette, typography, spacing, border radius
│   └── config.ts                     # API keys and endpoints
├── supabase-schema.sql               # Full database schema with RLS policies
├── app.json                          # Expo configuration
├── package.json                      # Dependencies
└── tsconfig.json                     # TypeScript configuration
```

---

## Screens & Flows

### Auth Flow
```
App Launch → (auth)/index.tsx (Sign In)
                          ↓
                    (auth)/signup.tsx (3-step onboarding)
                          ├── Step 1: Email + Password
                          ├── Step 2: Select wellness goal (8 options)
                          └── Step 3: Select interests (10 options, multi-select)
                          ↓
                    Creates user with 7-day premium trial
                    Redirects to (tabs)/index.tsx
```

### Main App Flow (5 tabs)
```
Home ────────── Dashboard with mood chart, weekly stats, AI insight, quick actions
Check-in ────── Mood + stress selector → notes → submit → AI processes async
Exercises ───── Grid of 10 exercises → intro screen → interactive exercise → completion
Chat ────────── AI conversation → text input → TTS playback → voice recording (stub)
Profile ─────── Avatar, goals, interests, trial status, sign out
```

### Check-in Flow
```
Tap "Start Check-in" → Select mood (1-5) → Select stress (1-5) → Optional notes
    ↓
Submit → Save to local state immediately → Show "Check-in saved!" screen
    ↓
AI processes in background → Response appears on home dashboard
```

### Exercise Flow
```
Browse exercises → Tap one → Intro screen (benefits, tips, duration)
    ↓
Tap "Start Now" → Interactive exercise begins
    ↓
Complete → Show success screen → Return to exercise list
```

### Chat Flow
```
Open Chat → Empty state with quick suggestions
    ↓
Type message or tap suggestion → AI responds (typing indicator shown)
    ↓
Messages scroll automatically → Tap speaker icon to hear AI response aloud
```

---

## AI System

### Provider
**NVIDIA NIM API** — `mistral-large-3-675b-instruct-2512` model
- Endpoint: `https://integrate.api.nvidia.com/v1/chat/completions`
- Fast inference, high-quality conversational output
- Cost-effective compared to OpenAI

### Three AI Functions

#### 1. `getMoodResponse()` — Called on check-in submission
- Receives: mood (1-5), stress (1-5), notes, previous 5 check-ins
- Returns: Personalized empathetic response with one actionable suggestion
- Runs asynchronously so the user isn't blocked waiting

#### 2. `getChatResponse()` — Called on each chat message
- Receives: full conversation history (last 10 messages), user profile
- Returns: Conversational AI response
- System prompt covers: stress, sleep, relationships, loneliness, anxiety, motivation, finances, family, personal growth

#### 3. `getWeeklyInsight()` — Called after fetching mood entries
- Receives: last 7 days of mood data
- Returns: Pattern observation + one actionable tip (max 3 sentences)
- Only runs when user has 3+ check-ins in the week

### System Prompt (AI Personality)
The AI is designed as:
- Warm and genuine, never robotic or generic
- Validates feelings first, then offers gentle guidance
- Direct and practical — no fluffy platitudes
- Concise responses (2-4 paragraphs max)
- Covers all life areas: work, relationships, health, finances, family, personal growth

---

## State Management

Three Zustand stores, each handling one domain:

### `useUserStore`
| State | Description |
|---|---|
| `user` | Current user object (email, goals, interests, trial, tier) |
| `loading` | Loading state for auth operations |
| `signUp()` | Create account + profile + 7-day trial |
| `signIn()` | Authenticate + load profile |
| `signOut()` | Clear session and user state |
| `checkTrial()` | Check if trial period is still active |

**Fallback mode**: If Supabase is not configured, stores user data locally in memory.

### `useMoodStore`
| State | Description |
|---|---|
| `entries` | Array of mood entries sorted newest first |
| `loading` | Loading state for mood operations |
| `weeklyInsight` | AI-generated weekly pattern insight |
| `fetchMoods()` | Load entries from Supabase |
| `submitMood()` | Save entry + trigger async AI response |
| `getTodayMood()` | Find today's entry (or undefined) |
| `getAverageMood()` | Calculate average mood score |
| `getMoodTrend()` | Detect trend: 'up', 'down', or 'stable' |

### `useChatStore`
| State | Description |
|---|---|
| `messages` | Array of chat messages (user + assistant) |
| `isTyping` | Whether AI is currently generating a response |
| `fetchMessages()` | Load chat history from Supabase |
| `sendMessage()` | Add user message, get AI response, save both |
| `clearChat()` | Delete all messages for the user |

---

## Database Schema

Run `supabase-schema.sql` in the Supabase SQL editor. It creates:

### Tables

| Table | Columns | Purpose |
|---|---|---|
| `users` | id, email, wellnessGoals, interests, trial_end, tier, created_at | User profiles and subscription status |
| `mood_entries` | id, user_id, mood, stress, notes, ai_response, created_at | Daily mood check-ins with AI responses |
| `chat_messages` | id, user_id, role, content, created_at | Chat conversation history |
| `community_posts` | id, user_id, display_name, content, anonymous, created_at, likes | Anonymous community feed |
| `exercises` | id, title, description, duration, category, content, icon | Exercise catalog |

### Security
All tables have **Row-Level Security (RLS)** enabled:
- Users can only read/write their own mood entries and chat messages
- Everyone can read community posts, but only create their own
- Exercises are publicly readable

---

## How To Run

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo Go app on your phone (iOS/Android)

### Setup

```bash
# 1. Clone and install
cd MindMate
npm install

# 2. Start the dev server
npx expo start

# 3. Open on your device
# - Scan the QR code with Expo Go (Android)
# - Scan with Camera app (iOS)
# - Or press 'a' for Android emulator, 'i' for iOS simulator
```

### Without Supabase (local mode)
The app works immediately without any backend configuration. Sign in with any email/password and use all features locally. Data won't persist across app restarts.

### With Supabase (persistent data)
1. Create a project at https://supabase.com
2. Copy your project URL and anon key
3. Update `src/config.ts` with your credentials
4. Run `supabase-schema.sql` in the Supabase SQL editor

---

## How To Build

### Android (APK / AAB)
```bash
npx eas build --platform android --profile preview
```

### iOS (TestFlight / IPA)
```bash
npx eas build --platform ios --profile preview
```

### Requirements
- EAS account: `npx eas login`
- `eas.json` configured in project root
- Apple Developer account for iOS builds

---

## Configuration

### `src/config.ts`
```typescript
// Supabase (optional — app works without it in local mode)
export const SUPABASE_URL = 'YOUR_SUPABASE_URL';
export const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

### `src/services/ai.ts`
The NVIDIA API key is embedded in `src/services/ai.ts`. For production, move it to a backend proxy or environment variable.

### `app.json`
- `expo.name`: App display name
- `expo.slug`: App identifier
- `expo.scheme`: Deep linking scheme
- `expo.ios.bundleIdentifier`: iOS bundle ID
- `expo.android.package`: Android package name

---

## Revenue Model

| Plan | Price | Features |
|---|---|---|
| **Free Trial** | 7 days | Full access to all features |
| **Premium** | $9.99/mo | Unlimited AI chat, all exercises, full community, weekly insights |
| **Free** | $0 | 1 check-in/day, read-only community, limited exercises |

The tier system is tracked in the `users` table via the `tier` column. The 7-day trial starts on sign-up.

---

## Design System

### Colors
| Token | Hex | Usage |
|---|---|---|
| `primary` | `#6C63FF` | Buttons, active states, AI responses |
| `accent` | `#FF6584` | Alerts, check-in card, likes |
| `background` | `#F8F9FE` | App background |
| `surface` | `#FFFFFF` | Cards, input fields |
| `text` | `#1A1A2E` | Primary text |
| `textSecondary` | `#6B7280` | Labels, subtitles |
| `success` | `#34D399` | Positive mood, completion |
| `warning` | `#FBBF24` | Neutral mood, insights |
| `error` | `#EF4444` | Stress, sign out |

### Mood Colors
| Level | Hex | Icon |
|---|---|---|
| 1 — Terrible | `#EF4444` | `sad` |
| 2 — Rough | `#F97316` | `warning` |
| 3 — Okay | `#FBBF24` | `remove-circle` |
| 4 — Good | `#34D399` | `happy` |
| 5 — Great | `#10B981` | `star` |

---

## API Endpoints

### NVIDIA NIM (AI)
```
POST https://integrate.api.nvidia.com/v1/chat/completions
Authorization: Bearer <API_KEY>
Content-Type: application/json

Body: {
  "model": "mistralai/mistral-large-3-675b-instruct-2512",
  "messages": [...],
  "max_tokens": 300-500,
  "temperature": 0.6-0.8
}
```

### Supabase
All database operations go through the Supabase JS client SDK. No direct REST calls — the client handles auth tokens, refresh, and RLS automatically.
