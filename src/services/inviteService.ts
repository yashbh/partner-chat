/**
 * Invite Service
 * Handles generation and validation of partner invite codes
 * Uses 6-digit codes stored in Firestore
 */

import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from './firebase'

/**
 * Generate a random 6-digit code
 */
const generateRandomCode = (): string => {
  // Generate a 6-digit code (000000 to 999999)
  return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Generate and store a 6-digit invite code for a user
 * Returns the code
 */
export const generateInviteCode = async (userId: string): Promise<string> => {
  let code: string
  let attempts = 0
  const maxAttempts = 10

  // Try to generate a unique code
  while (attempts < maxAttempts) {
    code = generateRandomCode()

    try {
      // Check if code already exists
      const codeRef = doc(db, 'inviteCodes', code)
      const codeSnap = await getDoc(codeRef)

      if (!codeSnap.exists()) {
        // Code is available, store it
        await setDoc(codeRef, {
          userId: userId,
          createdAt: new Date().toISOString(),
          expiresAt: null // Could add expiration if needed
        })
        console.log('✅ Invite code generated:', code)
        return code
      }
    } catch (error) {
      console.error('Error checking/creating invite code:', error)
      // If it's a permission error, throw it so the UI can show it
      if (error instanceof Error && error.message.includes('permission')) {
        throw new Error('Firestore permission denied. Please update security rules for inviteCodes collection.')
      }
    }

    attempts++
  }

  // Fallback: if we can't find a unique code, use a timestamp-based one
  try {
    code = Date.now().toString().slice(-6).padStart(6, '0')
    const codeRef = doc(db, 'inviteCodes', code)
    await setDoc(codeRef, {
      userId: userId,
      createdAt: new Date().toISOString(),
      expiresAt: null
    })
    console.log('✅ Invite code generated (fallback):', code)
    return code
  } catch (error) {
    console.error('Error creating fallback invite code:', error)
    throw new Error('Failed to generate invite code. Please check Firestore permissions.')
  }
}

/**
 * Get user ID from invite code
 */
export const getUserIdFromCode = async (code: string): Promise<string | null> => {
  try {
    // Remove any spaces or formatting
    const cleanCode = code.replace(/\s+/g, '').trim()

    // Validate it's 6 digits
    if (!/^\d{6}$/.test(cleanCode)) {
      return null
    }

    const codeRef = doc(db, 'inviteCodes', cleanCode)
    const codeSnap = await getDoc(codeRef)

    if (!codeSnap.exists()) {
      return null
    }

    const data = codeSnap.data()
    return data.userId || null
  } catch (error) {
    console.error('Error getting user ID from code:', error)
    return null
  }
}

/**
 * Validate invite code format (6 digits)
 */
export const validateInviteCode = (code: string): boolean => {
  // Remove spaces and check if it's 6 digits
  const cleanCode = code.replace(/\s+/g, '').trim()
  return /^\d{6}$/.test(cleanCode)
}

/**
 * Format code for display (add space in middle: XXX XXX)
 */
export const formatInviteCode = (code: string): string => {
  const cleanCode = code.replace(/\s+/g, '').trim()
  if (cleanCode.length === 6) {
    return `${cleanCode.slice(0, 3)} ${cleanCode.slice(3)}`
  }
  return cleanCode
}
