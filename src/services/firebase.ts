import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
import { getDatabase } from 'firebase/database'
import { getAnalytics } from 'firebase/analytics'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBJzjBzmPHJxvFBatSmjMlDfd1JtR3XHpE",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "partner-chat-a1af6.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "partner-chat-a1af6",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "partner-chat-a1af6.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "106656793406",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:106656793406:web:4de71d88a0803cfc05a26f",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-XYXYCGGLVV",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://partner-chat-a1af6-default-rtdb.asia-southeast1.firebasedatabase.app/",
}

// Validate configuration
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.warn('Firebase configuration is missing. Please set environment variables.')
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const auth = getAuth(app)
export const db = getFirestore(app)
export const rtdb = getDatabase(app)
export const storage = getStorage(app)

// Initialize Analytics (only in browser environment)
let analytics: ReturnType<typeof getAnalytics> | null = null
if (typeof window !== 'undefined') {
  try {
    analytics = getAnalytics(app)
  } catch (error) {
    console.warn('Analytics initialization failed (may not be available in dev mode):', error)
  }
}

export { analytics }
export default app
