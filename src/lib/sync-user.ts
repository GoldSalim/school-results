import { clerkClient } from '@clerk/nextjs/server';
import { db } from './db';

export async function syncClerkUser(userId: string) {
  // 1. Check if the user already exists in our database
  const existingUser = await db.user.findUnique({
    where: { id: userId },
  });

  if (existingUser) return existingUser;

  // 2. If they don't exist, fetch their details from Clerk
  const client = await clerkClient();
  const clerkUser = await client.users.getUser(userId);
  
  const role = (clerkUser.publicMetadata?.role as string) || 'STUDENT';
  const email = clerkUser.emailAddresses[0]?.emailAddress || '';

  // 3. Create them in the database
  const newUser = await db.user.create({
    data: {
      id: userId,
      email: email,
      name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'New User',
      role: role as any, // ADMIN, TEACHER, or STUDENT
      // If it's the first Admin, we attach them to the default school
      schoolId: role === 'ADMIN' ? 'seed-school-1' : null, 
    },
  });

  return newUser;
}