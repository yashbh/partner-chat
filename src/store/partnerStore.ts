import { create } from 'zustand'
import { collection, query, where, getDocs, addDoc, doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/services/firebase'
import type { Partner } from '@/types/user'

interface PartnerState {
  partner: Partner | null
  partnerId: string | null
  loading: boolean
  hasPartner: boolean
  checkPartner: () => Promise<void>
  createPartnership: (partnerUserId: string) => Promise<{ error: Error | null }>
  acceptInvite: (inviteCode: string) => Promise<{ error: Error | null }>
}

export const usePartnerStore = create<PartnerState>((set, get) => ({
  partner: null,
  partnerId: null,
  loading: false,
  hasPartner: false,

  checkPartner: async () => {
    set({ loading: true })
    try {
      const user = auth.currentUser
      if (!user) {
        set({ hasPartner: false, loading: false })
        return
      }

      // Check if user has an active partnership
      const partnersRef = collection(db, 'partners')
      const q = query(
        partnersRef,
        where('status', '==', 'active'),
        where('user1_id', '==', user.uid)
      )

      const q2 = query(
        partnersRef,
        where('status', '==', 'active'),
        where('user2_id', '==', user.uid)
      )

      const [snapshot1, snapshot2] = await Promise.all([
        getDocs(q),
        getDocs(q2)
      ])

      let partnership: any = null

      if (!snapshot1.empty) {
        partnership = { id: snapshot1.docs[0].id, ...snapshot1.docs[0].data() }
      } else if (!snapshot2.empty) {
        partnership = { id: snapshot2.docs[0].id, ...snapshot2.docs[0].data() }
      }

      if (partnership) {
        // Determine which user is the partner
        const partnerUserId = partnership.user1_id === user.uid
          ? partnership.user2_id
          : partnership.user1_id

        // Fetch partner's profile
        const partnerRef = doc(db, 'users', partnerUserId)
        const partnerSnap = await getDoc(partnerRef)

        if (partnerSnap.exists()) {
          const partnerData = partnerSnap.data()
          set({
            partner: {
              id: partnerData.id || partnerUserId,
              name: partnerData.name,
              avatar: partnerData.avatar_url || undefined,
              isOnline: false, // Will be updated by presence tracking
              lastSeen: undefined,
            },
            partnerId: partnership.id,
            hasPartner: true,
          })
        } else {
          set({ hasPartner: false, partner: null, partnerId: null })
        }
      } else {
        set({ hasPartner: false, partner: null, partnerId: null })
      }
    } catch (error) {
      console.error('Check partner error:', error)
      set({ hasPartner: false })
    } finally {
      set({ loading: false })
    }
  },

  createPartnership: async (partnerUserId: string) => {
    set({ loading: true })
    try {
      const user = auth.currentUser
      if (!user) {
        return { error: new Error('Not authenticated') }
      }

      // Ensure user1_id < user2_id for consistency
      const [user1Id, user2Id] = user.uid < partnerUserId
        ? [user.uid, partnerUserId]
        : [partnerUserId, user.uid]

      // Check if partnership already exists
      const partnersRef = collection(db, 'partners')
      const q = query(
        partnersRef,
        where('user1_id', '==', user1Id),
        where('user2_id', '==', user2Id)
      )

      const existingSnapshot = await getDocs(q)

      if (!existingSnapshot.empty) {
        // Partnership exists, just refresh
        await get().checkPartner()
        return { error: null }
      }

      // Create new partnership
      await addDoc(partnersRef, {
        user1_id: user1Id,
        user2_id: user2Id,
        status: 'active',
        created_at: new Date().toISOString(),
      })

      await get().checkPartner()
      return { error: null }
    } catch (error) {
      return { error: error as Error }
    } finally {
      set({ loading: false })
    }
  },

  acceptInvite: async (inviteCode: string) => {
    set({ loading: true })
    try {
      const user = auth.currentUser
      if (!user) {
        return { error: new Error('Not authenticated') }
      }

      // Import invite service
      const { getUserIdFromCode } = await import('@/services/inviteService')

      // Clean the code (remove spaces)
      const cleanCode = inviteCode.replace(/\s+/g, '').trim()

      // Get user ID from code
      const inviterUserId = await getUserIdFromCode(cleanCode)

      if (!inviterUserId) {
        return { error: new Error('Invalid invite code. Please check and try again.') }
      }

      // Verify inviter exists
      const inviterRef = doc(db, 'users', inviterUserId)
      const inviterSnap = await getDoc(inviterRef)

      if (!inviterSnap.exists()) {
        return { error: new Error('Invalid invite code. The user who created this code no longer exists.') }
      }

      if (inviterUserId === user.uid) {
        return { error: new Error('Cannot partner with yourself') }
      }

      // Create partnership
      return await get().createPartnership(inviterUserId)
    } catch (error) {
      console.error('Error accepting invite:', error)
      return { error: error as Error }
    } finally {
      set({ loading: false })
    }
  },
}))
