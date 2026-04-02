import { pgTable, uuid, text, jsonb, timestamp } from 'drizzle-orm/pg-core'

export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey(),
  email: text('email'),
  fullName: text('full_name'),
  level: text('level'),          // 'beginner' | 'intermediate' | 'advanced'
  role: text('role').notNull().default('member'),  // 'member' | 'admin'
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  funnelStage: text('funnel_stage').notNull().default('email_captured'),
  assessmentData: jsonb('assessment_data'),        // full answers blob (per D-02)
  assignedLevel: text('assigned_level'),            // persists through checkout (ACCS-07)
  locale: text('locale'),                           // es | es-AR | es-MX
  convertedUserId: uuid('converted_user_id'),       // set when lead converts to user
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

// Type exports for use across the app
export type Profile = typeof profiles.$inferSelect
export type NewProfile = typeof profiles.$inferInsert
export type Lead = typeof leads.$inferSelect
export type NewLead = typeof leads.$inferInsert
