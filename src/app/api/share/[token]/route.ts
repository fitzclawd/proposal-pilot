import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('proposals')
    .select('*')
    .eq('share_token', token)
    .single()

  if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Track view
  await supabase
    .from('proposals')
    .update({
      share_views: data.share_views + 1,
      last_viewed_at: new Date().toISOString(),
    })
    .eq('share_token', token)

  // Return only safe fields (omit user_id)
  const { user_id: _uid, ...safeData } = data
  return NextResponse.json(safeData)
}
