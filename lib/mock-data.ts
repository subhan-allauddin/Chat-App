import type { Conversation, Message } from '@/types/chat'

export const conversations: Conversation[] = [
  { id: 'sarah', name: 'Sarah Wilson', initials: 'SW', preview: 'Are we still on for tomorrow?', time: '10:42 AM', unread: 2, online: true },
  { id: 'mike', name: 'Mike Thompson', initials: 'MT', preview: 'That sounds great, thanks!', time: 'Yesterday', online: true },
  { id: 'emily', name: 'Emily Davis', initials: 'ED', preview: 'I’ll send over the files shortly.', time: 'Yesterday' },
  { id: 'james', name: 'James Miller', initials: 'JM', preview: 'Let me know what you think.', time: 'Mon' },
  { id: 'lisa', name: 'Lisa Anderson', initials: 'LA', preview: 'Thanks for your help!', time: 'Sun' },
  { id: 'david', name: 'David Brown', initials: 'DB', preview: 'See you next week.', time: 'Sat' },
]

export const messages: Message[] = [
  { id: '1', conversationId: 'sarah', sender: 'them', text: 'Hey! How are you doing?', time: '10:38 AM' },
  { id: '2', conversationId: 'sarah', sender: 'me', text: 'I’m doing great, thanks for asking! How about you?', time: '10:39 AM', status: 'read' },
  { id: '3', conversationId: 'sarah', sender: 'them', text: 'I’m good! Just finished up a big project at work.', time: '10:40 AM' },
  { id: '4', conversationId: 'sarah', sender: 'me', text: 'That’s awesome! You must be relieved.', time: '10:41 AM', status: 'read' },
  { id: '5', conversationId: 'sarah', sender: 'them', text: 'Absolutely. Are we still on for tomorrow?', time: '10:42 AM' },
]
