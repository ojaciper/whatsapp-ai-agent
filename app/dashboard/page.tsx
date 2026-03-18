'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import ConversationList from '@/components/ConversationList'
import ChatThread from '@/components/ChatThread'
import { supabase } from '@/lib/supabase/client'

export default function DashboardPage() {
  const router = useRouter()
  const [authenticated, setAuthenticated] = useState(false)
  const [selectedConversationId, setSelectedConversationId] = useState<string>()
  const [selectedPhoneNumber, setSelectedPhoneNumber] = useState<string>()

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then((session) => {
      if (!session.data.session) {
        router.push('/auth/login')
      } else {
        setAuthenticated(true)
      }
    })

    // List for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        router.push('/auth/login')
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [router])

  if (!authenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark-bg">
        <p className="text-gray-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-dark-bg">
      <Navbar />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-80 bg-dark-surface border-r border-dark-border">
          <ConversationList
            onSelectConversation={(conversationId, phoneNumber) => {
              setSelectedConversationId(conversationId)
              setSelectedPhoneNumber(phoneNumber)
            }}
            selectedConversationId={selectedConversationId}
          />
        </div>

        {/* Main chat area */}
        <div className="flex-1">
          <ChatThread
            conversationId={selectedConversationId}
            phoneNumber={selectedPhoneNumber}
          />
        </div>
      </div>
    </div>
  )
}
