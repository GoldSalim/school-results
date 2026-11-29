import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { compare } from 'bcryptjs';
import { z } from 'zod';
import { db } from './db';

const credentialsSchema = z.object({
  identifier: z.string().min(1),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt', maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: { identifier: {}, password: {} },
      async authorize(raw) {
        try {
          const parsed = credentialsSchema.safeParse(raw);
          if (!parsed.success) return null;
          
          const { identifier, password } = parsed.data;
          let user = null;

          // --- 1. EMAIL LOGIN (Admin, Teacher, Parent) ---
          if (identifier.includes('@')) {
            const email = identifier.toLowerCase().trim();
            
            // Check the User table first
            user = await db.user.findUnique({
              where: { email },
            });
            
            // If not found, check the Parent table
            if (!user) {
              const parent = await db.parent.findUnique({
                where: { email },
                include: { user: true }
              });
              user = parent?.user || null;
            }
          } 
          // --- 2. ADMISSION NUMBER LOGIN (Student) ---
          else {
            const student = await db.student.findFirst({
              where: { 
                admissionNo: {
                  equals: identifier.trim(),
                  mode: 'insensitive'
                }
              },
              include: { user: true }
            });
            user = student?.user || null;
          }

          // --- 3. VERIFICATION ---
          if (!user || !user.isActive) {
            console.log("Login failed: User not found or inactive.");
            return null;
          }

          const ok = await compare(password, user.passwordHash);
          if (!ok) {
            console.log("Login failed: Incorrect password.");
            return null;
          }

          // Update last login timestamp
          await db.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });

          // --- 4. RETURN USER SESSION ---
          return {
            id: user.id,
            email: user.email || '',
            name: user.name,
            role: user.role,
            schoolId: user.schoolId ?? undefined,
          };
        } catch (error) {
          console.error("Auth Error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.schoolId = (user as any).schoolId;
        token.uid = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.uid;
        (session.user as any).role = token.role;
        (session.user as any).schoolId = token.schoolId;
      }
      return session;
    },
  },
});