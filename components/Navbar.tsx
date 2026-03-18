'use client'

import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export default function Navbar() {
  const router = useRouter()
  const [userEmail, setUserEmail] = useState('')

  useEffect(() => {
    supabase.auth.getSession().then((session) => {
      if (session.data.session?.user?.email) {
        setUserEmail(session.data.session.user.email)
      }
    })
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    localStorage.removeItem('supabase_session')
    router.push('/auth/login')
  }

  return (
    <nav className="bg-dark-surface border-b border-dark-border p-4 flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-white">WhatsApp Dashboard</h1>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-gray-400 text-sm">{userEmail}</span>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
