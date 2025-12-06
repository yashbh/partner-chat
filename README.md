# Partner Chat

A mobile-first Progressive Web App (PWA) for one-on-one partner communication, with native iOS and Android app support.

## Features

-   📱 **Mobile-First Design** - Optimized for mobile devices
-   🌐 **Progressive Web App** - Installable, offline-capable
-   📲 **Native Apps** - iOS and Android support via Capacitor
-   💬 **Real-time Chat** - WebSocket-based messaging
-   🔒 **Secure** - End-to-end encryption ready
-   ⚡ **Fast** - Built with Vite for optimal performance

## Tech Stack

-   React 18 + TypeScript
-   Vite
-   Tailwind CSS
-   Capacitor (iOS/Android)
-   Socket.io
-   Zustand

## Getting Started

### Prerequisites

-   Node.js 18+ and npm
-   For iOS: Xcode and CocoaPods
-   For Android: Android Studio

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Native Development

```bash
# Sync web assets to native projects
npm run cap:sync

# Open iOS project
npm run cap:ios

# Open Android project
npm run cap:android
```

## Project Structure

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed architecture documentation.

## Development

The app is structured with:

-   `src/components/` - Reusable UI components
-   `src/pages/` - Page components (routes)
-   `src/store/` - State management (Zustand)
-   `src/services/` - API and service layer
-   `src/hooks/` - Custom React hooks

## License

ISC
