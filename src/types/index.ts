export interface Profile {
  id: string
  email: string
  full_name?: string
  logo_url?: string
  brand_color: string
  default_hourly_rate: number
  services: string[]
  created_at: string
}

export interface ProposalSection {
  id: string
  title: string
  content: string
}

export interface ProposalContent {
  sections: ProposalSection[]
  pricing_table?: PricingRow[]
  total_amount?: number
  currency?: string
}

export interface PricingRow {
  description: string
  quantity: number
  unit: string
  rate: number
  amount: number
}

export interface Proposal {
  id: string
  user_id: string
  template_id?: string
  title: string
  client_name?: string
  client_email?: string
  status: 'draft' | 'sent' | 'viewed' | 'accepted' | 'rejected'
  raw_brief?: string
  content: ProposalContent
  share_token?: string
  share_views: number
  last_viewed_at?: string
  created_at: string
  updated_at: string
}

export interface Template {
  id: string
  user_id?: string
  name: string
  category: 'web-dev' | 'design' | 'consulting' | 'marketing' | 'custom'
  description?: string
  content: { sections: { id: string; title: string; content: string }[] }
  is_builtin: boolean
  created_at: string
}
