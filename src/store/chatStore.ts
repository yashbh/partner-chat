import { create } from 'zustand'
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  getDocs,
  onSnapshot,
  Timestamp,
  Unsubscribe,
  type QueryDocumentSnapshot,
  type DocumentChange,
  type QuerySnapshot
} from 'firebase/firestore'
import { ref, onValue, set as setRTDB, onDisconnect, serverTimestamp } from 'firebase/database'
import { auth, db, rtdb } from '@/services/firebase'
import type { Message } from '@/types/chat'

interface ChatState {
  messages: Message[]
  loading: boolean
  partnerTyping: boolean
  partnerOnline: boolean
  messagesUnsubscribe: Unsubscribe | null
  pollingInterval: NodeJS.Timeout | null
  lastMessageTimestamp: number | null

  loadMessages: (partnerId: string) => Promise<void>
  sendMessage: (content: string, partnerId: string, messageId?: string) => Promise<{ error: Error | null }>
  sendNudge: (partnerId: string) => Promise<{ error: Error | null }>
  lastNudgeTime: number | null
  subscribeToMessages: (partnerId: string) => void
  subscribeToPresence: (partnerId: string) => void
  subscribeToTyping: (partnerId: string) => void
  startPolling: (partnerId: string) => void
  stopPolling: () => void
  checkForNewMessages: (partnerId: string) => Promise<void>
  retryMessage: (messageId: string, content: string, partnerId: string) => Promise<void>
  setPartnerTyping: (typing: boolean) => void
  updateTypingStatus: (partnerId: string, typing: boolean) => void
  setPartnerOnline: (online: boolean) => void
  cleanup: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  loading: false,
  partnerTyping: false,
  partnerOnline: false,
  messagesUnsubscribe: null,
  pollingInterval: null,
  lastMessageTimestamp: null,
  lastNudgeTime: null,

  loadMessages: async (partnerId: string) => {
    set({ loading: true })
    try {
      const user = auth.currentUser
      if (!user) return

      // Get the partnership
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

      if (!partnershipId) return

      // Load messages
      const messagesRef = collection(db, 'messages')
      const messagesQuery = query(
        messagesRef,
        where('partner_id', '==', partnershipId),
        orderBy('created_at', 'asc'),
        limit(100)
      )

      const messagesSnapshot = await getDocs(messagesQuery)

      const formattedMessages: Message[] = messagesSnapshot.docs.map((doc: QueryDocumentSnapshot) => {
        const data = doc.data()
        const timestamp = data.created_at?.toDate?.() || new Date(data.created_at)
        return {
          id: doc.id,
          senderId: data.sender_id,
          receiverId: data.sender_id === user.uid ? partnerId : user.uid,
          content: data.content,
          timestamp: timestamp.getTime(),
          status: data.status || 'sent',
          type: data.type || 'text',
        }
      })

      // Ensure messages are sorted by timestamp
      formattedMessages.sort((a, b) => a.timestamp - b.timestamp)

      // Set last message timestamp for polling
      const lastTimestamp = formattedMessages.length > 0
        ? Math.max(...formattedMessages.map(m => m.timestamp))
        : null

      console.log(`📥 Loaded ${formattedMessages.length} messages, last timestamp:`, lastTimestamp)

      set({
        messages: formattedMessages,
        lastMessageTimestamp: lastTimestamp
      })
    } catch (error) {
      console.error('Error loading messages:', error)
    } finally {
      set({ loading: false })
    }
  },

  sendMessage: async (content: string, partnerId: string, messageId?: string) => {
    const user = auth.currentUser
    if (!user) {
      return { error: new Error('Not authenticated') }
    }

    console.log('📤 Sending message:', { content, partnerId, messageId })

    // Get the partnership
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
      console.error('❌ No active partnership found')
      return { error: new Error('No active partnership found') }
    }

    console.log('✅ Partnership found:', partnershipId)

    // If retrying, use existing message ID, otherwise create new optimistic message
    const tempId = messageId || `temp-${Date.now()}-${Math.random()}`
    const isRetry = !!messageId

    if (!isRetry) {
      // Create optimistic message immediately
      const optimisticMessage: Message = {
        id: tempId,
        senderId: user.uid,
        receiverId: partnerId,
        content: content,
        timestamp: Date.now(),
        status: 'sending',
        type: 'text',
        retryCount: 0,
      }

      // Add optimistic message to UI immediately
      set((state) => {
        const updatedMessages = [...state.messages, optimisticMessage]
        updatedMessages.sort((a, b) => a.timestamp - b.timestamp)
        console.log('✅ Added optimistic message to UI. Total messages:', updatedMessages.length)
        return { messages: updatedMessages }
      })
    } else {
      // Update existing message to 'sending' status
      set((state) => {
        const updatedMessages = state.messages.map((msg) =>
          msg.id === tempId
            ? { ...msg, status: 'sending' as const, retryCount: (msg.retryCount || 0) + 1 }
            : msg
        )
        return { messages: updatedMessages }
      })
    }

    // Send message asynchronously
    try {
      console.log('📡 Inserting message into Firestore...')
      const messagesRef = collection(db, 'messages')
      const messageData = {
        partner_id: partnershipId,
        sender_id: user.uid,
        content: content,
        type: 'text',
        status: 'sent',
        created_at: Timestamp.now(),
      }

      const docRef = await addDoc(messagesRef, messageData)
      console.log('✅ Message successfully inserted into Firestore:', docRef.id)

      // The real-time listener will pick this up and replace the optimistic message
      // But we can also update it immediately
      const realMessage: Message = {
        id: docRef.id,
        senderId: user.uid,
        receiverId: partnerId,
        content: content,
        timestamp: Date.now(),
        status: 'sent',
        type: 'text',
      }

      // Replace optimistic message with real one
      set((state) => {
        const updatedMessages = state.messages.map((msg) =>
          msg.id === tempId ? realMessage : msg
        )
        updatedMessages.sort((a, b) => a.timestamp - b.timestamp)
        console.log('✅ Replaced optimistic message with real one. Total messages:', updatedMessages.length)
        return { messages: updatedMessages }
      })

      return { error: null }
    } catch (error: unknown) {
      console.error('❌ Exception sending message:', error)
      // Update optimistic message to show error
      set((state) => {
        const updatedMessages = state.messages.map((msg) =>
          msg.id === tempId
            ? { ...msg, status: 'failed' as const }
            : msg
        )
        updatedMessages.sort((a, b) => a.timestamp - b.timestamp)
        return { messages: updatedMessages }
      })
      return { error: error as Error }
    }
  },

  sendNudge: async (partnerId: string) => {
    const user = auth.currentUser
    if (!user) {
      return { error: new Error('Not authenticated') }
    }

    // Check cooldown (30 seconds between nudges)
    const { lastNudgeTime } = get()
    const now = Date.now()
    const NUDGE_COOLDOWN = 30000 // 30 seconds

    if (lastNudgeTime && (now - lastNudgeTime) < NUDGE_COOLDOWN) {
      const remainingSeconds = Math.ceil((NUDGE_COOLDOWN - (now - lastNudgeTime)) / 1000)
      return { error: new Error(`Please wait ${remainingSeconds} seconds before nudging again`) }
    }

    console.log('👋 Sending nudge to partner:', partnerId)

    // Get the partnership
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
      return { error: new Error('No active partnership found') }
    }

    try {
      // Send nudge as a special message type
      const messagesRef = collection(db, 'messages')
      const nudgeData = {
        partner_id: partnershipId,
        sender_id: user.uid,
        content: '👋 Nudge',
        type: 'nudge',
        status: 'sent',
        is_nudge: true,
        created_at: Timestamp.now(),
      }

      await addDoc(messagesRef, nudgeData)

      // Update last nudge time
      set({ lastNudgeTime: now })

      console.log('✅ Nudge sent successfully')
      return { error: null }
    } catch (error: unknown) {
      console.error('❌ Error sending nudge:', error)
      return { error: error as Error }
    }
  },

  subscribeToMessages: (partnerId: string) => {
    const { messagesUnsubscribe } = get()
    if (messagesUnsubscribe) {
      messagesUnsubscribe()
    }

    const user = auth.currentUser
    if (!user) return

    // Get the partnership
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

      console.log('🔌 Setting up Firestore real-time listener for partnership:', partnershipId)

      const messagesRef = collection(db, 'messages')
      const messagesQuery = query(
        messagesRef,
        where('partner_id', '==', partnershipId),
        orderBy('created_at', 'asc')
      )

      const unsubscribe = onSnapshot(
        messagesQuery,
        (snapshot: QuerySnapshot) => {
          console.log('🔔 Firestore snapshot received. Changes:', snapshot.docChanges().length)

          snapshot.docChanges().forEach((change: DocumentChange) => {
            if (change.type === 'added' || change.type === 'modified') {
              const data = change.doc.data()
              const timestamp = data.created_at?.toDate?.() || new Date(data.created_at)

              const message: Message = {
                id: change.doc.id,
                senderId: data.sender_id,
                receiverId: data.sender_id === user.uid ? partnerId : user.uid,
                content: data.content,
                timestamp: timestamp.getTime(),
                status: data.status || 'sent',
                type: (data.type || 'text') as Message['type'],
                isNudge: data.is_nudge || data.type === 'nudge',
              }

              set((state) => {
                console.log('📨 Processing new message from Firestore:', message.id, message.content)

                // Avoid duplicates
                const existingIndex = state.messages.findIndex((m) => m.id === message.id)
                if (existingIndex !== -1) {
                  // Update existing message
                  const newMessages = [...state.messages]
                  newMessages[existingIndex] = message
                  newMessages.sort((a, b) => a.timestamp - b.timestamp)
                  return {
                    messages: newMessages,
                    lastMessageTimestamp: message.timestamp
                  }
                }

                // Check if replacing optimistic message
                const tempIndex = state.messages.findIndex(
                  (m) => m.senderId === message.senderId &&
                    m.content === message.content &&
                    (m.status === 'sending' || m.status === 'failed') &&
                    m.id.startsWith('temp-')
                )

                if (tempIndex !== -1) {
                  console.log('🔄 Replacing optimistic message with real one')
                  const newMessages = [...state.messages]
                  newMessages[tempIndex] = message
                  newMessages.sort((a, b) => a.timestamp - b.timestamp)
                  return {
                    messages: newMessages,
                    lastMessageTimestamp: message.timestamp
                  }
                }

                // Add new message
                console.log('✅ Adding new message from partner. Current count:', state.messages.length)
                const updatedMessages = [...state.messages, message]
                updatedMessages.sort((a, b) => a.timestamp - b.timestamp)
                console.log('📊 Updated message count:', updatedMessages.length)

                return {
                  messages: updatedMessages,
                  lastMessageTimestamp: message.timestamp
                }
              })
            }
          })
        },
        (error: Error) => {
          console.error('❌ Firestore listener error:', error)
          // Start polling as fallback
          get().startPolling(partnerId)
        }
      )

      set({ messagesUnsubscribe: unsubscribe })
      console.log('✅ Firestore real-time listener active')
    })
  },

  subscribeToPresence: (partnerId: string) => {
    // RTDB Presence System
    const user = auth.currentUser
    if (!user) return

    console.log('📡 Setting up RTDB presence tracking')

    // 1. Manage my own connection state
    const connectedRef = ref(rtdb, '.info/connected')
    const myPresenceRef = ref(rtdb, `presence/${user.uid}`)

    onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        console.log('🔌 RTDB Connected')
        // When we disconnect, update presence to offline
        onDisconnect(myPresenceRef).set({
          online: false,
          last_seen: serverTimestamp()
        })

        // Set presence to online
        setRTDB(myPresenceRef, {
          online: true,
          last_seen: serverTimestamp()
        })
      }
    })

    // 2. Listen to partner's presence
    const partnerPresenceRef = ref(rtdb, `presence/${partnerId}`)
    onValue(partnerPresenceRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val()
        const isOnline = data?.online === true
        console.log('👤 Partner presence update (RTDB):', isOnline ? 'Online' : 'Offline')
        set({ partnerOnline: isOnline })
      } else {
        set({ partnerOnline: false })
      }
    })
  },

  subscribeToTyping: (partnerId: string) => {
    const user = auth.currentUser
    if (!user) return

    // Path: typing/{userId}_{partnerId}
    // I write to: typing/{user.uid}_{partnerId}
    // I listen to: typing/{partnerId}_{user.uid} (what partner writes to me)

    console.log('⌨️ Setting up RTDB typing listener')
    const typingRef = ref(rtdb, `typing/${partnerId}_${user.uid}`)

    onValue(typingRef, (snapshot) => {
      if (snapshot.exists()) {
        const isTyping = snapshot.val() === true
        console.log('⌨️ Partner typing (RTDB):', isTyping)
        set({ partnerTyping: isTyping })
      } else {
        set({ partnerTyping: false })
      }
    })
  },

  setPartnerTyping: (typing: boolean) => {
    // This is updated via real-time listeners now, but we keep this setter for local optimistic updates if needed
    set({ partnerTyping: typing })
  },

  // NEW helper to set typing status (to be called by component with partnerId)
  updateTypingStatus: (partnerId: string, typing: boolean) => {
    const user = auth.currentUser
    if (!user) return

    const myTypingRef = ref(rtdb, `typing/${user.uid}_${partnerId}`)
    setRTDB(myTypingRef, typing).catch(console.error)
  },

  checkForNewMessages: async (partnerId: string) => {
    try {
      const user = auth.currentUser
      if (!user) return

      const { lastMessageTimestamp } = get()

      // Get the partnership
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

      if (!partnershipId) return

      // Query for new messages
      const messagesRef = collection(db, 'messages')
      let messagesQuery = query(
        messagesRef,
        where('partner_id', '==', partnershipId),
        orderBy('created_at', 'desc'),
        limit(10)
      )

      const messagesSnapshot = await getDocs(messagesQuery)

      if (!messagesSnapshot.empty) {
        const newMessages: Message[] = []

        messagesSnapshot.docs.forEach((doc: QueryDocumentSnapshot) => {
          const data = doc.data()
          const timestamp = data.created_at?.toDate?.() || new Date(data.created_at)

          // Only include messages newer than last timestamp
          if (!lastMessageTimestamp || timestamp.getTime() > lastMessageTimestamp) {
            newMessages.push({
              id: doc.id,
              senderId: data.sender_id,
              receiverId: data.sender_id === user.uid ? partnerId : user.uid,
              content: data.content,
              timestamp: timestamp.getTime(),
              status: data.status || 'sent',
              type: (data.type || 'text') as Message['type'],
              isNudge: data.is_nudge || data.type === 'nudge',
            })
          }
        })

        if (newMessages.length > 0) {
          console.log(`📨 Polling found ${newMessages.length} new message(s)`)

          set((state) => {
            const existingIds = new Set(state.messages.map(m => m.id))
            const uniqueNewMessages = newMessages.filter(m => !existingIds.has(m.id))

            if (uniqueNewMessages.length > 0) {
              const latestTimestamp = Math.max(...uniqueNewMessages.map(m => m.timestamp))
              const updatedMessages = [...state.messages, ...uniqueNewMessages]
              updatedMessages.sort((a, b) => a.timestamp - b.timestamp)
              console.log('📊 Total messages after polling update:', updatedMessages.length)

              return {
                messages: updatedMessages,
                lastMessageTimestamp: latestTimestamp
              }
            }
            return state
          })
        }
      }
    } catch (error) {
      console.error('Error in checkForNewMessages:', error)
    }
  },

  startPolling: (partnerId: string) => {
    const { pollingInterval } = get()
    if (pollingInterval) {
      clearInterval(pollingInterval)
    }

    console.log('🔄 Starting message polling (every 2 seconds)')
    const interval = setInterval(() => {
      get().checkForNewMessages(partnerId)
    }, 2000)

    set({ pollingInterval: interval })
  },

  stopPolling: () => {
    const { pollingInterval } = get()
    if (pollingInterval) {
      console.log('⏹️ Stopping message polling')
      clearInterval(pollingInterval)
      set({ pollingInterval: null })
    }
  },

  retryMessage: async (messageId: string, content: string, partnerId: string) => {
    console.log('🔄 Retrying message:', messageId)
    await get().sendMessage(content, partnerId, messageId)
  },

  setPartnerOnline: (online: boolean) => {
    set({ partnerOnline: online })
  },

  cleanup: () => {
    const { messagesUnsubscribe, pollingInterval } = get()
    console.log('🧹 Cleaning up all subscriptions and polling')

    if (messagesUnsubscribe) messagesUnsubscribe()
    if (pollingInterval) clearInterval(pollingInterval)

    // Detach RTDB listeners
    const user = auth.currentUser
    if (user) {
      // We can't easily reference the specific refs here without storing them.
      // But in RTDB, calling off() on a path is tricky without the callback ref.
      // Ideally we should store the unsubscribe functions or refs.
      // For now, let's implement basic offline setting.
      const myPresenceRef = ref(rtdb, `presence/${user.uid}`)
      // Set offline explicitly
      setRTDB(myPresenceRef, {
        online: false,
        last_seen: serverTimestamp()
      }).catch(console.error)
    }

    set({
      messagesUnsubscribe: null,
      pollingInterval: null,
      messages: [],
      partnerTyping: false,
      partnerOnline: false,
      lastMessageTimestamp: null,
    })
  },
}))
