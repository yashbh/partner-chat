import { create } from 'zustand'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/services/firebase'
import type { User } from '@/types/user'

interface AuthState {
  user: User | null
  loading: boolean
  initialized: boolean
  signUp: (email: string, password: string, name: string) => Promise<{ error: Error | null }>
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  initialize: () => Promise<void>
  updateUserProfile: (updates: { name?: string; avatar?: string }) => Promise<void>
}

const createUserProfile = async (firebaseUser: FirebaseUser, name: string) => {
  const userRef = doc(db, 'users', firebaseUser.uid)
  await setDoc(userRef, {
    email: firebaseUser.email,
    name: name,
    avatar_url: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }, { merge: true })
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    set({ loading: true })

    // Listen for auth state changes
    onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user profile from Firestore
        const userRef = doc(db, 'users', firebaseUser.uid)
        const userSnap = await getDoc(userRef)

        if (userSnap.exists()) {
          const userData = userSnap.data()
          set({
            user: {
              id: firebaseUser.uid,
              email: userData.email,
              name: userData.name,
              avatar: userData.avatar_url || undefined,
            },
          })
        } else {
          // Create profile if it doesn't exist
          await createUserProfile(firebaseUser, firebaseUser.email || 'User')
          set({
            user: {
              id: firebaseUser.uid,
              email: firebaseUser.email || '',
              name: firebaseUser.email || 'User',
              avatar: undefined,
            },
          })
        }
      } else {
        set({ user: null })
      }
      set({ loading: false, initialized: true })
    })
  },

  signUp: async (email: string, password: string, name: string) => {
    set({ loading: true })
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const firebaseUser = userCredential.user

      // Update Firebase Auth profile
      await updateProfile(firebaseUser, { displayName: name })

      // Create user profile in Firestore
      await createUserProfile(firebaseUser, name)

      // Fetch the created profile
      const userRef = doc(db, 'users', firebaseUser.uid)
      const userSnap = await getDoc(userRef)

      if (userSnap.exists()) {
        const userData = userSnap.data()
        set({
          user: {
            id: firebaseUser.uid,
            email: userData.email,
            name: userData.name,
            avatar: userData.avatar_url || undefined,
          },
        })
      }

      return { error: null }
    } catch (error: any) {
      console.error('Sign up error:', error)
      return { error: error as Error }
    } finally {
      set({ loading: false })
    }
  },

  signIn: async (email: string, password: string) => {
    set({ loading: true })
    try {
      await signInWithEmailAndPassword(auth, email, password)
      // User will be set by onAuthStateChanged listener
      return { error: null }
    } catch (error: any) {
      console.error('Sign in error:', error)
      return { error: error as Error }
    } finally {
      set({ loading: false })
    }
  },

  signOut: async () => {
    set({ loading: true })
    try {
      await firebaseSignOut(auth)
      set({ user: null })
    } catch (error) {
      console.error('Sign out error:', error)
    } finally {
      set({ loading: false })
    }
  },

  updateUserProfile: async (updates: { name?: string; avatar?: string }) => {
    set((state) => {
      if (!state.user) return state
      return {
        user: {
          ...state.user,
          name: updates.name ?? state.user.name,
          avatar: updates.avatar ?? state.user.avatar,
        },
      }
    })
  },
}))
