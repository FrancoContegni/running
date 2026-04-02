import { describe, it } from 'vitest'

describe('leads schema', () => {
  it.todo('leads table has email column (not null)')
  it.todo('leads table has funnel_stage column with default email_captured')
  it.todo('leads table has assessment_data jsonb column')
  it.todo('leads table has assigned_level column (ACCS-07: persists through checkout)')
  it.todo('leads table has converted_user_id column (ACCS-07: links to user)')
  it.todo('leads table has locale column')
})

describe('leads query helpers', () => {
  it.todo('createLead inserts a lead and returns it')
  it.todo('getLeadByEmail finds lead by email')
  it.todo('updateLeadStage updates funnel_stage')
  it.todo('linkLeadToUser sets converted_user_id and stage to converted')
})
