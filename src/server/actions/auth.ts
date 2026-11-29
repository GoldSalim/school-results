'use server';

import { db } from '@/lib/db';
import { compare } from 'bcryptjs';
import { cookies } from 'next/headers';
import { SignJWT } from 'jose'; // We'll use a simple JWT for the student session

const JWT_SECRET = new TextEncoder().encode(process.env.AUTH_SECRET || 'fallback-secret-key-1234567890');

export async function studentLogin(formData: FormData) {
  const identifier = formData.get('identifier') as string;
  const password = formData.get('password') as string;

  if (!identifier || !password) return { error: 'Please enter your credentials.' };

  try {
    // 1. Find student by Admission Number
    const student = await db.student.findFirst({
      where: { admissionNo: identifier.trim().toUpperCase() },
      include: { user: true }
    });

    if (!student || !student.user || !student.user.passwordHash) {
      return { error: 'Invalid Admission Number or Password.' };
    }

    // 2. Verify Password
    const isValid = await compare(password, student.user.passwordHash);
    if (!isValid) return { error: 'Invalid Admission Number or Password.' };

    // 3. Create a secure session token for the student
    const token = await new SignJWT({ 
      userId: student.userId, 
      role: 'STUDENT',
      studentId: student.id 
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('7d')
      .sign(JWT_SECRET);

    // 4. Set the cookie
    (await cookies()).set('student-session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 7 days
    });

    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Login failed. Please try again.' };
  }
}