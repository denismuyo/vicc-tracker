export type Innovation = {
  id: string
  name: string
  category: string
  layer: string
  stage: string
  completion_percent: number
  priority_score: number
  problem_statement: string | null
  vision: string | null
  created_at: string
}

export type GrantCompetition = {
  id: string
  innovation_id: string
  name: string
  organizer: string | null
  type: string
  status: string
  amount_requested: number | null
  amount_awarded: number | null
  date_applied: string | null
  follow_up_date: string | null
  created_at: string
}
