import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const { email, name } = await req.json()
  if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 })

  const supabase = await createClient()
  const { error } = await supabase.from('waitlist').insert({ email, name })

  if (error?.code === '23505') {
    return NextResponse.json({ message: "You're already on the list!" })
  }
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ message: 'Welcome to the waitlist!' })
}

export async function GET() {
  const supabase = await createClient()
  const { count } = await supabase.from('waitlist').select('*', { count: 'exact', head: true })
  return NextResponse.json({ count })
}
