'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { revalidatePath } from 'next/cache';
import { hash } from 'bcryptjs';

const createStudentSchema = z.object({
  fullName: z.string().min(2, 'Name is too short').max(120),
  admissionNo: z.string().min(1, 'Admission number is required').max(40),
  classId: z.string().min(1, 'Please select a class'),
});

export async function createStudent(formData: FormData) {
  const { schoolId } = await requireAdmin();
  
  const rawData = {
    fullName: formData.get('fullName'),
    admissionNo: formData.get('admissionNo'),
    classId: formData.get('classId'),
  };

  const parsed = createStudentSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await db.student.create({
      data: {
        ...parsed.data,
        admissionNo: parsed.data.admissionNo.toUpperCase(),
        schoolId,
      },
    });
    
    revalidatePath('/admin/students');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2002') {
      return { error: 'A student with this admission number already exists.' };
    }
    return { error: 'Failed to create student. Please try again.' };
  }
}

export async function updateStudent(formData: FormData) {
  const { schoolId } = await requireAdmin();
  
  const studentId = formData.get('studentId') as string;
  const rawData = {
    fullName: formData.get('fullName'),
    admissionNo: formData.get('admissionNo'),
    classId: formData.get('classId'),
  };

  const parsed = createStudentSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    await db.student.update({
      where: { id: studentId, schoolId },
      data: {
        ...parsed.data,
        admissionNo: parsed.data.admissionNo.toUpperCase(),
      },
    });
    revalidatePath('/admin/students');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2002') {
      return { error: 'Admission number already exists.' };
    }
    return { error: 'Failed to update student.' };
  }
}

export async function deleteStudent(studentId: string) {
  const { schoolId } = await requireAdmin();

  try {
    await db.student.delete({
      where: { id: studentId, schoolId },
    });
    revalidatePath('/admin/students');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to delete student. They may have linked results or accounts.' };
  }
}

// ==========================================
// STUDENT SELF-ACTIVATION
// ==========================================
export async function setupStudentPassword(formData: FormData) {
  const admissionNo = formData.get('admissionNo') as string;
  const password = formData.get('password') as string;

  if (!admissionNo || !password) return { error: 'Missing fields' };
  if (password.length < 6) return { error: 'Password must be at least 6 characters long.' };

  const attemptRegistration = async (retries = 3): Promise<{ success?: boolean, error?: string }> => {
    try {
      const student = await db.student.findFirst({
        where: { 
          admissionNo: {
            equals: admissionNo.trim(),
            mode: 'insensitive'
          }
        },
      });

      if (!student) return { error: 'Admission number not found. Please contact your school admin.' };
      if (student.userId) return { error: 'This admission number already has a password set. Please log in.' };

      const passwordHash = await hash(password, 12);

      await db.$transaction(async (tx) => {
        const user = await tx.user.create({
          data: {
            email: `${student.admissionNo.toLowerCase()}@student.local`, 
            name: student.fullName,
            passwordHash,
            role: 'STUDENT',
            schoolId: student.schoolId,
          },
        });

        await tx.student.update({
          where: { id: student.id },
          data: { userId: user.id, isVerified: true },
        });
      });

      return { success: true };
    } catch (error: any) {
      if (retries > 0 && (error.code === 'P1001' || error.message.includes("Can't reach database server") || error.message.includes("Timed out"))) {
        await new Promise(res => setTimeout(res, 2000));
        return attemptRegistration(retries - 1);
      }
      return { error: `Registration failed: ${error.message || 'Unknown error'}` };
    }
  };

  return attemptRegistration();
}

// ==========================================
// PARENT SELF-ACTIVATION
// ==========================================
export async function setupParentPassword(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) return { error: 'Missing fields' };
  if (password.length < 6) return { error: 'Password must be at least 6 characters long.' };

  try {
    const parent = await db.parent.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: { user: true }
    });

    if (!parent || !parent.user) return { error: 'Parent account not found. Please contact the school admin.' };

    const passwordHash = await hash(password, 12);

    await db.user.update({
      where: { id: parent.user.id },
      data: { passwordHash, isActive: true },
    });

    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Activation failed. Please try again.' };
  }
}

// ==========================================
// TEACHER SELF-ACTIVATION
// ==========================================
export async function setupTeacherPassword(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) return { error: 'Missing fields' };
  if (password.length < 6) return { error: 'Password must be at least 6 characters long.' };

  try {
    const user = await db.user.findFirst({
      where: { email: email.toLowerCase().trim(), role: 'TEACHER' },
    });

    if (!user) return { error: 'Teacher account not found. Please contact the school admin.' };

    const passwordHash = await hash(password, 12);

    await db.user.update({
      where: { id: user.id },
      data: { passwordHash, isActive: true },
    });

    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Activation failed. Please try again.' };
  }
}