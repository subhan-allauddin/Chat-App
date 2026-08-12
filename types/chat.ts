export type Conversation = {
  id: string
  name: string
  initials: string
  preview: string
  time: string
  unread?: number
  online?: boolean
}

export type Message = {
  id: string
  conversationId: string
  sender: 'me' | 'them'
  text: string
  time: string
  status?: 'sent' | 'delivered' | 'read'
}
