'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { revalidatePath } from 'next/cache';

const announcementSchema = z.object({
  title: z.string().min(3, 'Title is too short'),
  content: z.string().min(5, 'Message is too short'),
});

export async function createAnnouncement(formData: FormData) {
  const { userId, schoolId } = await requireAdmin();
  const parsed = announcementSchema.safeParse({
    title: formData.get('title'),
    content: formData.get('content'),
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    await db.announcement.create({
      data: { ...parsed.data, schoolId, createdBy: userId },
    });
    revalidatePath('/admin/announcements');
    revalidatePath('/student/dashboard');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to post announcement.' };
  }
}