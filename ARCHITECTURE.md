# Partner Chat - Architecture Documentation

## Overview

Partner Chat is a mobile-first Progressive Web App (PWA) with native mobile app support, designed for one-on-one partner communication.

## Tech Stack

### Frontend Core

-   **React 18** - UI library
-   **TypeScript** - Type safety
-   **Vite** - Build tool and dev server
-   **React Router** - Client-side routing

### Styling

-   **Tailwind CSS** - Utility-first CSS framework (mobile-first approach)
-   **PostCSS** - CSS processing

### PWA & Native

-   **Vite PWA Plugin** - Service worker, manifest, offline support
-   **Capacitor** - Native mobile app wrapper (iOS & Android)
-   **Workbox** - Service worker caching strategies

### State Management

-   **Zustand** - Lightweight state management

### Real-time Communication

-   **Socket.io Client** - WebSocket-based real-time messaging

### Backend & Database

-   **Supabase** (Recommended) - PostgreSQL database with real-time subscriptions
    -   Built-in authentication
    -   Real-time subscriptions for live updates
    -   Row-level security for data protection
    -   RESTful API auto-generated
    -   Excellent offline support
    -   Self-hostable option available
-   **Alternative**: Firebase/Firestore - NoSQL with real-time sync

## Project Structure

```
partner-chat/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── chat/           # Chat-specific components
│   │   ├── common/         # Shared components (buttons, inputs, etc.)
│   │   └── layout/         # Layout components
│   ├── pages/              # Page components (routes)
│   │   ├── ChatPage.tsx
│   │   ├── AuthPage.tsx
│   │   └── SettingsPage.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useSocket.ts
│   │   ├── useAuth.ts
│   │   └── useChat.ts
│   ├── store/              # Zustand stores
│   │   ├── authStore.ts
│   │   ├── chatStore.ts
│   │   └── partnerStore.ts
│   ├── services/           # API and service layer
│   │   ├── api.ts
│   │   ├── socket.ts
│   │   └── storage.ts
│   ├── utils/              # Utility functions
│   │   ├── constants.ts
│   │   └── helpers.ts
│   ├── types/              # TypeScript type definitions
│   │   ├── chat.ts
│   │   ├── user.ts
│   │   └── api.ts
│   ├── App.tsx             # Main app component
│   ├── main.tsx            # Entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
│   ├── icons/             # PWA icons
│   └── manifest.json      # PWA manifest (auto-generated)
├── capacitor.config.ts    # Capacitor configuration
├── vite.config.ts         # Vite configuration
└── tailwind.config.js     # Tailwind configuration
```

## Architecture Decisions

### 1. Mobile-First Design

-   All UI components designed for mobile screens first
-   Responsive breakpoints for tablet/desktop
-   Touch-optimized interactions
-   Safe area insets support for notched devices

### 2. PWA Capabilities

-   **Offline Support**: Service worker caches assets and API responses
-   **Installable**: Users can install on home screen
-   **App-like Experience**: Standalone display mode
-   **Push Notifications**: For new messages (when supported)

### 3. Native App Support

-   **Capacitor**: Wraps PWA as native iOS/Android app
-   **Native Features**: Access to device APIs (camera, notifications, haptics)
-   **Code Sharing**: Same codebase for web and native

### 4. Real-time Communication

-   **Primary**: Supabase Realtime - PostgreSQL subscriptions for live updates
-   **Fallback**: Socket.io for custom WebSocket needs (typing indicators, presence)
-   **Message Queue**: Offline message queuing for reliability
-   **Typing Indicators**: Real-time presence updates

### 5. Database & Backend

-   **Supabase PostgreSQL**:
    -   **Users Table**: User profiles, authentication
    -   **Partners Table**: Partner relationships (one-to-one)
    -   **Messages Table**: Chat message history
    -   **Real-time Subscriptions**: Live message updates
    -   **Row-Level Security**: Ensure users only access their partner's data
    -   **Storage**: For media files (images, attachments)
-   **Offline Strategy**:
    -   IndexedDB for local message cache
    -   Sync queue for offline messages
    -   Automatic sync when online

### 6. State Management

-   **Zustand**: Lightweight, no boilerplate
-   **Local Storage**: Persist auth state and preferences
-   **IndexedDB**: Offline message storage (via idb library)

## Key Features

### Core Functionality

1. **Partner Pairing**: One-to-one partner relationship
2. **Real-time Messaging**: Instant message delivery
3. **Message History**: Persistent chat history
4. **Offline Support**: Queue messages when offline
5. **Push Notifications**: Alert for new messages

### Security

-   End-to-end encryption (to be implemented)
-   Secure authentication
-   Token-based session management

### Performance

-   Code splitting for faster initial load
-   Lazy loading of routes
-   Image optimization
-   Efficient re-rendering with React.memo

## Development Workflow

### Web Development

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
```

### Native Development

```bash
npm run cap:sync     # Sync web assets to native projects
npm run cap:ios      # Open iOS project in Xcode
npm run cap:android  # Open Android project in Android Studio
```

## Deployment

### Web/PWA

-   Deploy `dist` folder to static hosting (Vercel, Netlify, etc.)
-   Ensure HTTPS for PWA features

### Native Apps

-   Build iOS app via Xcode
-   Build Android app via Android Studio
-   Submit to App Store / Play Store

## Database Schema (Supabase)

### Tables

#### `users`

-   `id` (uuid, primary key)
-   `email` (text, unique)
-   `name` (text)
-   `avatar_url` (text, nullable)
-   `created_at` (timestamp)
-   `updated_at` (timestamp)

#### `partners`

-   `id` (uuid, primary key)
-   `user1_id` (uuid, foreign key -> users.id)
-   `user2_id` (uuid, foreign key -> users.id)
-   `created_at` (timestamp)
-   `status` (text: 'pending' | 'active' | 'blocked')
-   Unique constraint: (user1_id, user2_id)

#### `messages`

-   `id` (uuid, primary key)
-   `partner_id` (uuid, foreign key -> partners.id)
-   `sender_id` (uuid, foreign key -> users.id)
-   `content` (text)
-   `type` (text: 'text' | 'image' | 'file')
-   `media_url` (text, nullable)
-   `status` (text: 'sending' | 'sent' | 'delivered' | 'read')
-   `created_at` (timestamp)
-   Indexes: (partner_id, created_at DESC)

### Row-Level Security (RLS) Policies

-   Users can only read messages from their active partner relationship
-   Users can only insert messages to their partner relationship
-   Users can only update their own message status

## Future Considerations

1. **Supabase Integration**: Set up project, configure RLS policies
2. **Authentication**: Supabase Auth (email/password, OAuth)
3. **Media Support**: Supabase Storage for images/files
4. **E2E Encryption**: Client-side encryption before storing messages
5. **Read Receipts**: Update message status via real-time subscriptions
6. **Voice/Video**: WebRTC integration for real-time communication
7. **Push Notifications**: Supabase Edge Functions for server-side notifications
