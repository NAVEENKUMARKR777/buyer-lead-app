import { db, users } from './db';
import { eq } from 'drizzle-orm';
import { nanoid } from 'nanoid';

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
}

// Simple demo auth - in production, use proper auth like NextAuth.js
export async function getCurrentUser(): Promise<User | null> {
  // For demo purposes, return a default user
  // In production, this would check session/cookies
  const defaultUser = await db.select().from(users).where(eq(users.email, 'demo@example.com')).limit(1);
  
  if (defaultUser.length === 0) {
    // Create demo user if it doesn't exist
    const newUser = {
      id: nanoid(),
      email: 'demo@example.com',
      name: 'Demo User',
    };
    await db.insert(users).values(newUser);
    return newUser as User;
  }
  
  return defaultUser[0] as User;
}

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}
