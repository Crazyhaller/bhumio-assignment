# Eventually Consistent Form

> A production-grade form submission system with advanced retry handling, duplicate prevention, and robust state management.

![React](https://img.shields.io/badge/React-18.x-blue?logo=react)
![Vite](https://img.shields.io/badge/Vite-5.x-purple?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.x-teal?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

## 📋 Overview

This is a single-page React application built with **Vite** and **Tailwind CSS** that demonstrates production-ready patterns for form submissions. It includes:

- ✅ Comprehensive async state management using a state machine
- ✅ Automatic retry logic with configurable limits
- ✅ Built-in duplicate submission prevention
- ✅ Delayed response handling (5–10 seconds)
- ✅ Fully mocked API on the client (no backend required)

The application simulates real-world network conditions including temporary failures, delayed responses, and race conditions—without needing an actual backend.

---

## 🏗️ Architecture

### State Management

Submission state is managed using a **state machine** implemented with React's `useReducer` hook. This ensures:

- All asynchronous transitions are **explicit** and **predictable**
- State changes are easy to reason about and test
- No race conditions from concurrent operations

### State Diagram

```
┌─────┐    submit    ┌─────────┐    503     ┌──────────┐
│ idle├────────────> │ pending ├────────────> │ retrying │
└─────┘              └─────────┘             └────┬─────┘
                           ▲                      │
                           │ success (200)        │
                           └──────────────────────┘

                        ┌─────────┐
                        │ success │ (terminal state)
                        └─────────┘

                        ┌───────┐
                        │ error │ (terminal state)
                        └───────┘
```

### States

| State        | Description                                   | UI Behavior                                      |
| ------------ | --------------------------------------------- | ------------------------------------------------ |
| **idle**     | Initial state                                 | Form inputs enabled, submit button visible       |
| **pending**  | Submission in progress                        | Form disabled, loading indicator shown           |
| **retrying** | Temporary API failure (503), auto-retrying    | Form disabled, retry count displayed             |
| **success**  | Submission completed successfully             | Success message shown, form disabled until reset |
| **error**    | Retry limit exceeded or non-recoverable error | Error message shown, form disabled until reset   |

**Terminal States** (`success`, `error`) require an explicit reset action before another submission can occur.

---

## ⚙️ Retry Logic

### Mock API Behavior

The mock API randomly simulates real-world scenarios:

- **200** — Immediate success
- **503** — Temporary service failure (triggers retry)
- **5–10 seconds** — Delayed success response

### Retry Strategy

| Aspect        | Behavior                                                        |
| ------------- | --------------------------------------------------------------- |
| **Trigger**   | Only when API returns 503                                       |
| **Automatic** | Yes, retries occur without user intervention                    |
| **Limit**     | Capped at 3 attempts (configurable)                             |
| **Delay**     | Short delay between retry attempts                              |
| **Tracking**  | Retry count tracked outside React state to avoid stale closures |

### Error Handling

If the retry limit is exceeded:

- Submission transitions to the `error` state
- User is informed via error message
- User can reset the form and try again

**Note:** Successful or delayed responses are never retried.

---

## 🔒 Duplicate Submission Prevention

The application **guarantees** that users never see duplicate records, even under delayed or failed network conditions.

### Prevention Mechanisms

#### 1. Single In-Flight Submission

- While a submission is pending or retrying, the form is fully disabled
- A ref (`inFlightRef`) prevents additional submissions at the event level

#### 2. Request ID Validation

- Each submission is assigned a unique `requestId`
- Only responses matching the most recent `requestId` update state
- Late or stale responses are ignored

#### 3. Terminal State Enforcement

- After reaching `success` or `error`, the form remains disabled
- An explicit reset action is required before a new submission

### Guarantees

These safeguards ensure:

- ✅ No double submissions
- ✅ No duplicate success messages
- ✅ No race conditions from delayed responses

---

## 🤖 Mock API

The mock API is implemented as a JavaScript function returning a `Promise`. Each call randomly simulates one of these scenarios:

```javascript
// Example scenarios
- Immediate success (200)      // 33% chance
- Temporary failure (503)      // 33% chance
- Delayed success (5-10 sec)   // 34% chance
```

This simulates real-world unreliable network behavior without requiring a backend.

---

## 🚀 Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will start at `http://localhost:5173` (or the next available port).

---

## 📦 Technologies

- **React 18** — UI framework with hooks
- **Vite** — Fast, modern build tool
- **Tailwind CSS** — Utility-first CSS framework
- **useReducer** — State machine implementation

---

## ✨ Key Features Demonstrated

This project showcases production-level patterns:

- **Explicit Async State Management** — Clear transitions between states
- **Reliable Retry Handling** — Automatic retries with sensible limits
- **Strong Duplicate Prevention** — Multiple layers of protection
- **User-Friendly UX** — Clear visual feedback at each state
- **Production-Ready Design** — Mirrors real-world payment and submission flows
