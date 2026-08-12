'use client'

import { useMemo, useState } from 'react'
import { ArrowUp, Check, CheckCheck, Edit3, Menu, Paperclip, Search, Smile, X } from 'lucide-react'
import { conversations, messages as seedMessages } from '@/lib/mock-data'
import type { Conversation, Message } from '@/types/chat'

function Avatar({ conversation, small = false }: { conversation: Conversation; small?: boolean }) {
  return <div className={`relative flex shrink-0 items-center justify-center rounded-full bg-[#e4e5fb] font-semibold text-[#5758bd] ${small ? 'size-9 text-xs' : 'size-11 text-sm'}`}>
    {conversation.initials}
    {conversation.online && <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-[#4cc58b]" />}
  </div>
}

function Sidebar({ selected, setSelected, open, onClose }: { selected: string; setSelected: (id: string) => void; open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const filtered = conversations.filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
  return <aside className={`${open ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-20 flex w-[min(86vw,326px)] flex-col border-r border-border bg-sidebar transition-transform duration-200 lg:static lg:w-[326px] lg:translate-x-0`}>
    <div className="flex items-center justify-between px-6 pb-5 pt-7"><div><p className="font-display text-xl font-bold tracking-tight">Chatly</p><p className="mt-1 text-xs text-muted-foreground">Your conversations</p></div><button onClick={onClose} className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden" aria-label="Close menu"><X size={18} /></button></div>
    <div className="px-5"><div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2.5"><Search size={17} className="text-muted-foreground" /><input aria-label="Search conversations" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search conversations" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" /></div></div>
    <div className="flex items-center justify-between px-6 pb-3 pt-7"><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Messages</p><button className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted" aria-label="Edit messages"><Edit3 size={16} /></button></div>
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3">{filtered.map((conversation) => <button key={conversation.id} onClick={() => { setSelected(conversation.id); onClose() }} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${selected === conversation.id ? 'bg-accent' : 'hover:bg-muted'}`}><Avatar conversation={conversation} small /><span className="min-w-0 flex-1"><span className={`block truncate text-sm font-semibold ${selected === conversation.id ? 'text-accent-foreground' : ''}`}>{conversation.name}</span><span className="mt-0.5 block truncate text-xs text-muted-foreground">{conversation.preview}</span></span><span className="flex flex-col items-end gap-1 text-[10px] text-muted-foreground"><span>{conversation.time}</span>{conversation.unread && <span className="flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{conversation.unread}</span>}</span></button>)}</nav>
    <div className="border-t border-border p-4"><button className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-muted"><div className="flex size-9 items-center justify-center rounded-full bg-[#d9d9f8] text-xs font-bold text-[#5758bd]">JD</div><span className="flex-1"><span className="block text-sm font-semibold">Jordan Davis</span><span className="block text-xs text-muted-foreground">Online</span></span><span className="size-2 rounded-full bg-[#4cc58b]" /></button></div>
  </aside>
}

function ChatPanel({ conversation, messages, onSend, onMenu }: { conversation: Conversation; messages: Message[]; onSend: (text: string) => void; onMenu: () => void }) {
  const [text, setText] = useState('')
  const submit = () => { const trimmed = text.trim(); if (!trimmed) return; onSend(trimmed); setText('') }
  return <section className="flex min-w-0 flex-1 flex-col bg-[#fbfbfd]">
    <header className="flex items-center gap-3 border-b border-border bg-white px-5 py-4 sm:px-8"><button onClick={onMenu} className="rounded-lg p-2 text-muted-foreground hover:bg-muted lg:hidden" aria-label="Open conversations"><Menu size={20} /></button><Avatar conversation={conversation} small /><div className="flex-1"><h1 className="font-display text-base font-bold">{conversation.name}</h1><p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><span className="size-1.5 rounded-full bg-[#4cc58b]" />Active now</p></div><button className="rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label="Search chat"><Search size={19} /></button></header>
    <div className="flex-1 overflow-y-auto px-5 py-8 sm:px-12 lg:px-24"><div className="mx-auto flex max-w-2xl flex-col gap-4"><div className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Today</div>{messages.map((message) => <div key={message.id} className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[82%] sm:max-w-[70%] ${message.sender === 'me' ? 'items-end' : 'items-start'} flex flex-col`}><div className={`rounded-2xl px-4 py-3 text-sm leading-6 ${message.sender === 'me' ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md bg-muted text-foreground'}`}>{message.text}</div><div className="mt-1 flex items-center gap-1.5 px-1 text-[10px] text-muted-foreground">{message.time}{message.sender === 'me' && (message.status === 'read' ? <CheckCheck size={13} className="text-primary" /> : <Check size={13} />)}</div></div></div>)}</div></div>
    <div className="bg-white px-5 pb-6 pt-3 sm:px-12 lg:px-24"><div className="mx-auto max-w-2xl"><div className="flex items-end gap-2 rounded-2xl border border-border bg-white p-2 shadow-sm focus-within:border-primary/50"><button className="rounded-xl p-2 text-muted-foreground hover:bg-muted" aria-label="Attach file"><Paperclip size={18} /></button><textarea value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) { e.preventDefault(); submit() } }} rows={1} placeholder="Type a message..." className="max-h-28 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none placeholder:text-muted-foreground" /><button className="rounded-xl p-2 text-muted-foreground hover:bg-muted" aria-label="Add emoji"><Smile size={18} /></button><button onClick={submit} className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform hover:scale-105" aria-label="Send message"><ArrowUp size={18} /></button></div><p className="mt-2 text-center text-[10px] text-muted-foreground">Press Enter to send · Shift + Enter for a new line</p></div></div>
  </section>
}

export default function Home() {
  const [selected, setSelected] = useState('sarah')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [allMessages, setAllMessages] = useState(seedMessages)
  const conversation = useMemo(() => conversations.find((item) => item.id === selected) ?? conversations[0], [selected])
  const currentMessages = allMessages.filter((message) => message.conversationId === selected)
  const send = (text: string) => setAllMessages((prev) => [...prev, { id: crypto.randomUUID(), conversationId: selected, sender: 'me', text, time: 'Now', status: 'sent' }])
  return <main className="flex min-h-screen overflow-hidden"><Sidebar selected={selected} setSelected={setSelected} open={mobileOpen} onClose={() => setMobileOpen(false)} />{mobileOpen && <button className="fixed inset-0 z-10 bg-foreground/20 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close sidebar" />}<ChatPanel conversation={conversation} messages={currentMessages} onSend={send} onMenu={() => setMobileOpen(true)} /></main>
}
