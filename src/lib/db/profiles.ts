import { db } from './client'
import { profiles, type Profile } from './schema'
import { eq } from 'drizzle-orm'

export async function getProfile(userId: string): Promise<Profile | undefined> {
  return db.query.profiles.findFirst({
    where: eq(profiles.id, userId),
  })
}

export async function updateProfile(
  userId: string,
  data: Partial<Pick<Profile, 'fullName' | 'level'>>
) {
  const [profile] = await db
    .update(profiles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(profiles.id, userId))
    .returning()
  return profile
}
