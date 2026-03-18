'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase/client'

interface Conversation {
  id: string
  phone_number: string
  created_at: string
  updated_at: string
}

interface ConversationListProps {
  onSelectConversation: (conversationId: string, phoneNumber: string) => void
  selectedConversationId?: string
}

export default function ConversationList({
  onSelectConversation,
  selectedConversationId,
}: ConversationListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchConversations()

    // Subscribe to realtime updates for new conversations
    const channel = supabase
      .channel('conversations_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'conversations',
        },
        () => {
          fetchConversations()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchConversations = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Error fetching conversations:', error)
      } else {
        setConversations(data || [])
      }
    } catch (err) {
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const filteredConversations = conversations.filter((conv) =>
    conv.phone_number.includes(searchTerm)
  )

  return (
    <div className="flex flex-col h-full bg-dark-surface border-r border-dark-border">
      {/* Search bar */}
      <div className="p-4 border-b border-dark-border">
        <input
          type="text"
          placeholder="Search by phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Conversations list */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-gray-400 text-sm">Loading conversations...</div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-4 text-gray-400 text-sm">No conversations found</div>
        ) : (
          filteredConversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => onSelectConversation(conv.id, conv.phone_number)}
              className={`w-full p-4 border-b border-dark-border text-left transition hover:bg-dark-bg/50 ${
                selectedConversationId === conv.id ? 'bg-blue-600/20 border-b border-blue-500' : ''
              }`}
            >
              <div className="font-semibold text-white">{conv.phone_number}</div>
              <div className="text-xs text-gray-400 mt-1">
                {new Date(conv.updated_at).toLocaleDateString()}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
