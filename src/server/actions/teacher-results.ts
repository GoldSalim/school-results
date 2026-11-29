'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth'; // Assuming you still use NextAuth for now
import { redirect } from 'next/navigation';

const scoreSchema = z.object({
  studentId: z.string(),
  firstCA: z.coerce.number().min(0).max(10),
  secondCA: z.coerce.number().min(0).max(10),
  thirdCA: z.coerce.number().min(0).max(10),
  exam: z.coerce.number().min(0).max(70),
});

const teacherSaveSchema = z.object({
  classId: z.string(),
  subjectId: z.string(),
  termId: z.string(),
  scores: z.array(scoreSchema),
});

export async function saveTeacherScores(input: any) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const schoolId = (session?.user as any)?.schoolId;
  const role = (session?.user as any)?.role;

  if (!userId || role !== 'TEACHER') {
    return { error: 'Unauthorized. Only teachers can use this form.' };
  }

  const parsed = teacherSaveSchema.safeParse(input);
  if (!parsed.success) return { error: 'Invalid data submitted.' };

  const { classId, subjectId, termId, scores } = parsed.data;

  try {
    await db.$transaction(async (tx) => {
      // 1. Verify this teacher is actually assigned to this subject and class
      const assignment = await tx.teacherAssignment.findFirst({
        where: { teacherId: userId, subjectId, classId }
      });

      if (!assignment) throw new Error("You are not authorized to enter scores for this subject.");

      for (const score of scores) {
        const total = score.firstCA + score.secondCA + score.thirdCA + score.exam;
        
        let grade = 'F9';
        if (total >= 75) grade = 'A1';
        else if (total >= 70) grade = 'B2';
        // ... (rest of your grading logic) ...

        // 2. Find or create the parent Result record for the student
        // We use upsert so if the Admin (or another teacher) already created it, we don't overwrite their data.
        const result = await tx.result.upsert({
          where: { studentId_termId: { studentId: score.studentId, termId } },
          create: {
            studentId: score.studentId,
            classId,
            termId,
            schoolId,
            createdById: userId,
            status: 'DRAFT',
          },
          update: {
            updatedAt: new Date(), // Just touch the timestamp, don't overwrite anything else
          },
        });

        // 3. Upsert ONLY this specific subject's score
        // This is the magic part: it only updates English, and leaves Math alone.
        await tx.resultSubjectScore.upsert({
          where: { resultId_subjectId: { resultId: result.id, subjectId } },
          create: {
            resultId: result.id,
            subjectId,
            firstCA: score.firstCA,
            secondCA: score.secondCA,
            thirdCA: score.thirdCA,
            exam: score.exam,
            total,
            grade,
          },
          update: {
            firstCA: score.firstCA,
            secondCA: score.secondCA,
            thirdCA: score.thirdCA,
            exam: score.exam,
            total,
            grade,
          },
        });

        // 4. Recalculate the student's overall average
        const allScores = await tx.resultSubjectScore.findMany({
          where: { resultId: result.id }
        });
        const totalScore = allScores.reduce((acc, curr) => acc + curr.total, 0);
        const average = allScores.length > 0 ? (totalScore / allScores.length) : 0;

        await tx.result.update({
          where: { id: result.id },
          data: { totalScore, average }
        });
      }
    });

    revalidatePath('/teacher/dashboard');
    return { success: true };
  } catch (error: any) {
    console.error(error);
    return { error: error.message || 'Failed to save scores.' };
  }
}
