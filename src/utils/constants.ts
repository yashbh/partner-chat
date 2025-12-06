// API endpoints
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

// WebSocket configuration
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:3001'

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'partner_chat_auth_token',
  USER_DATA: 'partner_chat_user_data',
  PARTNER_DATA: 'partner_chat_partner_data',
} as const

// Message limits
export const MAX_MESSAGE_LENGTH = 5000
export const MESSAGES_PER_PAGE = 50
