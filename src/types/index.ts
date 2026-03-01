export type UserRole = 'admin' | 'editor' | 'viewer'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  avatar_url: string | null
  created_at: string
}

export type InnovationStage = 'Idea' | 'Validation' | 'Prototype' | 'MVP' | 'Live'

export interface Innovation {
  id: string
  name: string
  category: string
  layer: string
  stage: InnovationStage
  completion_percent: number
  problem_statement: string
  vision: string
  revenue_model: string
  priority_score: number
  created_by: string
  created_at: string
  updated_at: string
}

export interface InnovationUpdate {
  id: string
  innovation_id: string
  title: string
  description: string
  status_change: string | null
  created_by: string
  created_at: string
}

export type GrantType = 'Grant' | 'Competition' | 'Accelerator'
export type GrantStatus = 'Applied' | 'Shortlisted' | 'Won' | 'Rejected'

export interface GrantCompetition {
  id: string
  innovation_id: string
  name: string
  organizer: string
  type: GrantType
  stage_applied: string
  date_applied: string
  status: GrantStatus
  amount_requested: number
  amount_awarded: number
  notes: string
  follow_up_date: string | null
  created_at: string
}

export interface DashboardStats {
  totalInnovations: number
  innovationsByStage: Record<InnovationStage, number>
  totalGrantsApplied: number
  totalGrantsWon: number
  totalFundingSecured: number
  recentActivity: RecentActivity[]
}

export interface RecentActivity {
  id: string
  type: 'innovation_created' | 'innovation_updated' | 'grant_applied' | 'grant_won' | 'update_added'
  message: string
  timestamp: string
  innovation_name?: string
}
