import { create } from 'zustand'
import {
  collection,
  query,
  where,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  type Unsubscribe
} from 'firebase/firestore'
import { auth, db } from '@/services/firebase'
import { usePartnerStore } from './partnerStore'

export interface BucketItem {
  id: string
  title: string
  description?: string
  completed: boolean
  completedBy?: string
  completedAt?: string
  createdBy: string
  createdAt: string
  updatedAt: string
}

interface BucketListState {
  items: BucketItem[]
  loading: boolean
  unsubscribe: Unsubscribe | null

  loadBucketList: () => Promise<void>
  subscribeToBucketList: () => void
  addItem: (title: string, description?: string) => Promise<{ error: Error | null }>
  toggleComplete: (itemId: string) => Promise<{ error: Error | null }>
  deleteItem: (itemId: string) => Promise<{ error: Error | null }>
  cleanup: () => void
}

export const useBucketListStore = create<BucketListState>((set, get) => ({
  items: [],
  loading: false,
  unsubscribe: null,

  loadBucketList: async () => {
    const user = auth.currentUser
    if (!user) return

    set({ loading: true })
    try {
      const { partnerId } = usePartnerStore.getState()
      if (!partnerId) {
        set({ items: [], loading: false })
        return
      }

      // Get partnership
      const partnersRef = collection(db, 'partners')
      const q1 = query(partnersRef, where('user1_id', '==', user.uid), where('status', '==', 'active'))
      const q2 = query(partnersRef, where('user2_id', '==', user.uid), where('status', '==', 'active'))

      const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)])

      let partnershipId: string | null = null
      if (!snapshot1.empty) {
        partnershipId = snapshot1.docs[0].id
      } else if (!snapshot2.empty) {
        partnershipId = snapshot2.docs[0].id
      }

      if (!partnershipId) {
        set({ items: [], loading: false })
        return
      }

      // Load bucket list items
      const bucketListRef = collection(db, 'bucketLists')
      const itemsQuery = query(
        bucketListRef,
        where('partnership_id', '==', partnershipId),
        orderBy('createdAt', 'desc')
      )

      const itemsSnapshot = await getDocs(itemsQuery)
      const items: BucketItem[] = itemsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as BucketItem))

      set({ items, loading: false })
    } catch (error) {
      console.error('Error loading bucket list:', error)
      set({ items: [], loading: false })
    }
  },

  subscribeToBucketList: () => {
    const user = auth.currentUser
    if (!user) return

    // Cleanup existing subscription
    const { unsubscribe } = get()
    if (unsubscribe) {
      unsubscribe()
    }

    try {
      const { partnerId } = usePartnerStore.getState()
      if (!partnerId) return

      // Get partnership ID (we'll need to query it)
      const partnersRef = collection(db, 'partners')
      const q1 = query(partnersRef, where('user1_id', '==', user.uid), where('status', '==', 'active'))
      const q2 = query(partnersRef, where('user2_id', '==', user.uid), where('status', '==', 'active'))

      Promise.all([getDocs(q1), getDocs(q2)]).then(([snapshot1, snapshot2]) => {
        let partnershipId: string | null = null
        if (!snapshot1.empty) {
          partnershipId = snapshot1.docs[0].id
        } else if (!snapshot2.empty) {
          partnershipId = snapshot2.docs[0].id
        }

        if (!partnershipId) return

        const bucketListRef = collection(db, 'bucketLists')
        const itemsQuery = query(
          bucketListRef,
          where('partnership_id', '==', partnershipId),
          orderBy('createdAt', 'desc')
        )

        const unsubscribe = onSnapshot(
          itemsQuery,
          (snapshot) => {
            const items: BucketItem[] = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            } as BucketItem))
            set({ items })
          },
          (error) => {
            console.error('Error subscribing to bucket list:', error)
          }
        )

        set({ unsubscribe })
      })
    } catch (error) {
      console.error('Error setting up bucket list subscription:', error)
    }
  },

  addItem: async (title: string, description?: string) => {
    const user = auth.currentUser
    if (!user) {
      return { error: new Error('Not authenticated') }
    }

    try {
      const { partnerId } = usePartnerStore.getState()
      if (!partnerId) {
        return { error: new Error('No partner found') }
      }

      // Get partnership
      const partnersRef = collection(db, 'partners')
      const q1 = query(partnersRef, where('user1_id', '==', user.uid), where('status', '==', 'active'))
      const q2 = query(partnersRef, where('user2_id', '==', user.uid), where('status', '==', 'active'))

      const [snapshot1, snapshot2] = await Promise.all([getDocs(q1), getDocs(q2)])

      let partnershipId: string | null = null
      if (!snapshot1.empty) {
        partnershipId = snapshot1.docs[0].id
      } else if (!snapshot2.empty) {
        partnershipId = snapshot2.docs[0].id
      }

      if (!partnershipId) {
        return { error: new Error('Partnership not found') }
      }

      const bucketListRef = collection(db, 'bucketLists')
      await addDoc(bucketListRef, {
        partnership_id: partnershipId,
        title: title.trim(),
        description: description?.trim() || '',
        completed: false,
        createdBy: user.uid,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      return { error: null }
    } catch (error) {
      console.error('Error adding bucket item:', error)
      return { error: error as Error }
    }
  },

  toggleComplete: async (itemId: string) => {
    const user = auth.currentUser
    if (!user) {
      return { error: new Error('Not authenticated') }
    }

    try {
      const item = get().items.find(i => i.id === itemId)
      if (!item) {
        return { error: new Error('Item not found') }
      }

      const itemRef = doc(db, 'bucketLists', itemId)
      const newCompleted = !item.completed

      await updateDoc(itemRef, {
        completed: newCompleted,
        completedBy: newCompleted ? user.uid : null,
        completedAt: newCompleted ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString()
      })

      return { error: null }
    } catch (error) {
      console.error('Error toggling bucket item:', error)
      return { error: error as Error }
    }
  },

  deleteItem: async (itemId: string) => {
    const user = auth.currentUser
    if (!user) {
      return { error: new Error('Not authenticated') }
    }

    try {
      const item = get().items.find(i => i.id === itemId)
      if (!item) {
        return { error: new Error('Item not found') }
      }

      // Only allow creator to delete
      if (item.createdBy !== user.uid) {
        return { error: new Error('Only the creator can delete this item') }
      }

      const itemRef = doc(db, 'bucketLists', itemId)
      await deleteDoc(itemRef)

      return { error: null }
    } catch (error) {
      console.error('Error deleting bucket item:', error)
      return { error: error as Error }
    }
  },

  cleanup: () => {
    const { unsubscribe } = get()
    if (unsubscribe) {
      unsubscribe()
      set({ unsubscribe: null })
    }
  }
}))
