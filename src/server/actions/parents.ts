'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { revalidatePath } from 'next/cache';
import { hash } from 'bcryptjs';

const parentSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(6),
  studentIds: z.array(z.string()).min(1, 'Select at least one child'),
});

export async function createParent(formData: FormData) {
  const { schoolId } = await requireAdmin();
  
  const studentIds = formData.getAll('studentIds') as string[];
  
  const parsed = parentSchema.safeParse({
    fullName: formData.get('fullName'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    password: formData.get('password'),
    studentIds,
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const passwordHash = await hash(parsed.data.password, 12);

    await db.$transaction(async (tx) => {
      // 1. Create User account for login
      const user = await tx.user.create({
        data: {
          email: parsed.data.email.toLowerCase(),
          name: parsed.data.fullName,
          passwordHash,
          role: 'PARENT',
          schoolId,
        },
      });

      // 2. Create Parent record
      const parent = await tx.parent.create({
        data: {
          fullName: parsed.data.fullName,
          email: parsed.data.email.toLowerCase(),
          phone: parsed.data.phone,
          schoolId,
          userId: user.id,
        },
      });

      // 3. Link Students to the Parent
      await tx.student.updateMany({
        where: { id: { in: parsed.data.studentIds }, schoolId },
        data: { parentId: parent.id },
      });
    });

    revalidatePath('/admin/parents');
    return { success: true };
  } catch (error: any) {
    if (error.code === 'P2002') return { error: 'Email already exists.' };
    return { error: 'Failed to create parent.' };
  }
}