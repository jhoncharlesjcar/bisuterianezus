"use client"

import { createContext, useContext, useEffect, useState, useMemo, useRef, ReactNode } from "react"
import { User, Session } from "@supabase/supabase-js"
import { createClient } from "@/lib/supabase/client"
import type { Profile } from "@/lib/types"

interface AuthContextType {
  user: User | null
  profile: Profile | null
  session: Session | null
  loading: boolean
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  updateProfile: (data: Partial<Profile>) => Promise<{ error: Error | null }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = useMemo(() => createClient(), [])
  const currentUserId = useRef<string | null>(null)

  useEffect(() => {
    const getSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        setSession(session)
        currentUserId.current = session?.user?.id ?? null
        setUser(session?.user ?? null)

        if (session?.user) {
          const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", session.user.id)
            .maybeSingle() // Use maybeSingle to prevent 406/Not Acceptable on 0 rows

          if (error && error.code !== '42P01') {
            console.warn("Notice loading profile:", error.message)
          }
          setProfile(data || null)
        }
      } catch (err) {
        console.error("Error loading session:", err)
      } finally {
        setLoading(false)
      }
    }

    getSession()

    // Token refreshes and cross-tab/iframe sync fire this often with the same user.
    // Keep the same `user` object while the id is unchanged so consumers keyed on it
    // (admin role, profile, wishlist) don't refetch in a loop. Supabase calls are
    // deferred out of the callback, as the Supabase docs require.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: any, session: Session | null) => {
      setSession(session)
      const nextUser = session?.user ?? null
      const idChanged = currentUserId.current !== (nextUser?.id ?? null)
      currentUserId.current = nextUser?.id ?? null
      if (idChanged) setUser(nextUser)

      if (!nextUser) {
        setProfile(null)
        return
      }
      if (!idChanged) return

      setTimeout(async () => {
        try {
          const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", nextUser.id)
            .maybeSingle()

          if (error && error.code !== '42P01') {
            console.warn("Notice loading profile (auth change):", error.message)
          }
          setProfile(data || null)
        } catch {
          // ignore
        }
      }, 0)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName }
      }
    })

    if (!error && data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        email,
        full_name: fullName,
      })
    }

    return { error: error as Error | null }
  }

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { error: error as Error | null }
  }

  const signOut = async () => {
    try {
      // 1. Client-side sign out
      await supabase.auth.signOut()
      
      // 2. Server-side cookie clear via logout API
      await fetch("/api/auth/logout", { method: "POST" })
    } catch (error) {
      console.error("Error during sign out:", error)
    } finally {
      // 3. Reset local React state
      setUser(null)
      setProfile(null)
      setSession(null)
      
      // 4. Hard redirect to home to refresh Next.js server components and flush all client-side page cache
      window.location.href = "/"
    }
  }

  const updateProfile = async (data: Partial<Profile>) => {
    if (!user) return { error: new Error("No user logged in") }

    const { error } = await supabase
      .from("profiles")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", user.id)

    if (!error) {
      setProfile(prev => prev ? { ...prev, ...data } : null)
    }

    return { error: error as Error | null }
  }

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      session,
      loading,
      signUp,
      signIn,
      signOut,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
