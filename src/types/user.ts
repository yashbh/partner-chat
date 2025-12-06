export interface User {
  id: string
  name: string
  email: string
  avatar?: string
}

export interface Partner {
  id: string
  name: string
  avatar?: string
  isOnline: boolean
  lastSeen?: number
}
