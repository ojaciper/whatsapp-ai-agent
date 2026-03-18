'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Check if user is already logged in
    supabase.auth.getSession().then((session) => {
      if (session.data.session) {
        router.push('/dashboard')
      } else {
        router.push('/auth/login')
      }
    })
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950">
      <p className="text-gray-400">Loading...</p>
    </div>
  )
}
