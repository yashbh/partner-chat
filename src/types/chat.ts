export interface Message {
  id: string
  senderId: string
  receiverId: string
  content: string
  timestamp: number
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed'
  type: 'text' | 'image' | 'file' | 'nudge'
  retryCount?: number
  isNudge?: boolean
}

export interface ChatState {
  messages: Message[]
  isLoading: boolean
  error: string | null
}
