import { db } from './client'
import { leads, type NewLead } from './schema'
import { eq } from 'drizzle-orm'

export async function createLead(data: NewLead) {
  const [lead] = await db.insert(leads).values(data).returning()
  return lead
}

export async function getLeadByEmail(email: string) {
  return db.query.leads.findFirst({
    where: eq(leads.email, email),
  })
}

export async function updateLeadStage(id: string, stage: string) {
  const [lead] = await db
    .update(leads)
    .set({ funnelStage: stage, updatedAt: new Date() })
    .where(eq(leads.id, id))
    .returning()
  return lead
}

export async function linkLeadToUser(leadId: string, userId: string) {
  const [lead] = await db
    .update(leads)
    .set({
      convertedUserId: userId,
      funnelStage: 'converted',
      updatedAt: new Date(),
    })
    .where(eq(leads.id, leadId))
    .returning()
  return lead
}
