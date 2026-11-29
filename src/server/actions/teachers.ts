'use server';

import { z } from 'zod';
import { hash } from 'bcryptjs';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { revalidatePath } from 'next/cache';

const createTeacherSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  subjectId: z.string(),
  classId: z.string(),
});

export async function createTeacher(formData: FormData) {
  const { schoolId } = await requireAdmin();
  
  const parsed = createTeacherSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    subjectId: formData.get('subjectId'),
    classId: formData.get('classId'),
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const passwordHash = await hash(parsed.data.password, 12);
    
    // Create the User and the Assignment
    await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: parsed.data.email.toLowerCase(),
          name: parsed.data.name,
          passwordHash,
          role: 'TEACHER',
          schoolId,
        },
      });

      await tx.teacherAssignment.create({
        data: {
          teacherId: user.id,
          subjectId: parsed.data.subjectId,
          classId: parsed.data.classId,
        },
      });
    });

    revalidatePath('/admin/teachers');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2002') return { error: 'Email already exists.' };
    return { error: 'Failed to create teacher.' };
  }
}

export async function updateTeacher(formData: FormData) {
  const { schoolId } = await requireAdmin();
  
  const teacherId = formData.get('teacherId') as string;
  const rawData = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    subjectId: formData.get('subjectId') as string,
    classId: formData.get('classId') as string,
  };

  try {
    await db.$transaction(async (tx) => {
      // 1. Update the User record
      await tx.user.update({
        where: { id: teacherId, schoolId },
        data: {
          name: rawData.name,
          email: rawData.email.toLowerCase(),
        },
      });

      // 2. Clear old assignments and set the new one
      await tx.teacherAssignment.deleteMany({
        where: { teacherId },
      });

      await tx.teacherAssignment.create({
        data: {
          teacherId,
          subjectId: rawData.subjectId,
          classId: rawData.classId,
        },
      });
    });
    
    revalidatePath('/admin/teachers');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2002') return { error: 'Email already exists.' };
    return { error: 'Failed to update teacher.' };
  }
}

export async function deleteTeacher(teacherId: string) {
  const { schoolId } = await requireAdmin();

  try {
    await db.user.delete({
      where: { id: teacherId, schoolId },
    });
    revalidatePath('/admin/teachers');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to delete teacher.' };
  }
}