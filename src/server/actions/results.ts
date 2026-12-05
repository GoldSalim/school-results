'use server';

import { z } from 'zod';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';

// --- ADMIN UPLOAD VALIDATION ---
const scoreSchema = z.object({
  subjectId: z.string(),
  firstCA: z.coerce.number().min(0).max(10),
  secondCA: z.coerce.number().min(0).max(10),
  thirdCA: z.coerce.number().min(0).max(10),
  exam: z.coerce.number().min(0).max(70),
});

const studentResultSchema = z.object({
  studentId: z.string(),
  teacherRemark: z.string().optional(),
  principalRemark: z.string().optional(),
  scores: z.array(scoreSchema),
});

const uploadResultsSchema = z.object({
  classId: z.string(),
  termId: z.string(),
  studentsData: z.array(studentResultSchema),
});

// ==========================================
// 1. ADMIN BULK UPLOAD
// ==========================================
export async function saveBulkResults(input: any) {
  const { userId, schoolId } = await requireAdmin();
  const parsed = uploadResultsSchema.safeParse(input);
  
  if (!parsed.success) {
    return { error: 'Invalid data submitted. Please check the scores.' };
  }

  const { classId, termId, studentsData } = parsed.data;

  try {
    await db.$transaction(async (tx) => {
      for (const student of studentsData) {
        const result = await tx.result.upsert({
          where: { studentId_termId: { studentId: student.studentId, termId } },
          create: {
            studentId: student.studentId,
            classId,
            termId,
            schoolId,
            createdById: userId,
            status: 'DRAFT',
            teacherRemark: student.teacherRemark,
            principalRemark: student.principalRemark,
          },
          update: {
            ...(student.teacherRemark !== undefined && student.teacherRemark !== '' && { teacherRemark: student.teacherRemark }),
            ...(student.principalRemark !== undefined && student.principalRemark !== '' && { principalRemark: student.principalRemark }),
          },
        });

        for (const score of student.scores) {
          if (score.firstCA === 0 && score.secondCA === 0 && score.thirdCA === 0 && score.exam === 0) continue;

          const total = score.firstCA + score.secondCA + score.thirdCA + score.exam;
          
          let grade = 'F9';
          if (total >= 75) grade = 'A1';
          else if (total >= 70) grade = 'B2';
          else if (total >= 65) grade = 'B3';
          else if (total >= 60) grade = 'C4';
          else if (total >= 55) grade = 'C5';
          else if (total >= 50) grade = 'C6';
          else if (total >= 45) grade = 'D7';
          else if (total >= 40) grade = 'E8';

          await tx.resultSubjectScore.upsert({
            where: { resultId_subjectId: { resultId: result.id, subjectId: score.subjectId } },
            create: {
              resultId: result.id,
              subjectId: score.subjectId,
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
        }

        const allScores = await tx.resultSubjectScore.findMany({
          where: { resultId: result.id }
        });
        
        const totalOverallScore = allScores.reduce((acc, curr) => acc + curr.total, 0);
        const average = allScores.length > 0 ? totalOverallScore / allScores.length : 0;

        await tx.result.update({
          where: { id: result.id },
          data: { totalScore: totalOverallScore, average },
        });
      }
    });

    revalidatePath('/admin/results/manage');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to save results.' };
  }
}

// ==========================================
// 2. PUBLISH RESULTS (ADMIN)
// ==========================================
export async function publishResults(resultIds: string[], principalRemark?: string) {
  const { userId, schoolId } = await requireAdmin();
  
  try {
    await db.$transaction(async (tx) => {
      // 1. Publish the selected results
      await tx.result.updateMany({
        where: { id: { in: resultIds }, schoolId },
        data: { 
          status: 'PUBLISHED', 
          publishedById: userId, 
          publishedAt: new Date(),
          ...(principalRemark !== undefined && principalRemark !== '' && { principalRemark })
        },
      });

      // 2. Calculate positions for the affected classes
      const publishedResults = await tx.result.findMany({
        where: { id: { in: resultIds }, schoolId },
        select: { classId: true, termId: true },
      });

      const uniqueClassTerms = Array.from(new Set(publishedResults.map(r => `${r.classId}-${r.termId}`)))
        .map(str => {
          const [classId, termId] = str.split('-');
          return { classId, termId };
        });

      for (const { classId, termId } of uniqueClassTerms) {
        const allResults = await tx.result.findMany({
          where: { classId, termId, schoolId, status: 'PUBLISHED' },
          orderBy: { average: 'desc' },
          select: { id: true, average: true },
        });

        const totalStudents = allResults.length;

        let currentPosition = 1;
        for (let i = 0; i < allResults.length; i++) {
          if (i > 0 && allResults[i].average !== allResults[i - 1].average) {
            currentPosition = i + 1;
          }

          await tx.result.update({
            where: { id: allResults[i].id },
            data: { 
              position: currentPosition, 
              totalStudentsInClass: totalStudents 
            },
          });
        }
      }
    });

    revalidatePath('/admin/results/manage');
    revalidatePath('/student/results');
    revalidatePath('/parent');
    return { success: true };
  } catch (error) {
    console.error("Publish Error:", error);
    return { error: 'Failed to publish results.' };
  }
}

// ==========================================
// 3. TEACHER SCORE ENTRY
// ==========================================
export async function saveTeacherScores({ classId, subjectId, termId, scores, teacherRemark }: any) {
  const session = await auth();
  const currentUserId = (session?.user as any)?.id;
  const schoolId = (session?.user as any)?.schoolId;
  
  if (!currentUserId || !schoolId) {
    return { error: 'Session expired. Please log in again.' };
  }

  try {
    await db.$transaction(async (tx) => {
      for (const s of scores) {
        if (s.firstCA === 0 && s.secondCA === 0 && s.thirdCA === 0 && s.exam === 0) continue;

        const total = s.firstCA + s.secondCA + s.thirdCA + s.exam;
        
        let grade = 'F9';
        if (total >= 75) grade = 'A1';
        else if (total >= 70) grade = 'B2';
        else if (total >= 65) grade = 'B3';
        else if (total >= 60) grade = 'C4';
        else if (total >= 55) grade = 'C5';
        else if (total >= 50) grade = 'C6';
        else if (total >= 45) grade = 'D7';
        else if (total >= 40) grade = 'E8';

        const result = await tx.result.upsert({
          where: { studentId_termId: { studentId: s.studentId, termId } },
          create: { 
            studentId: s.studentId, 
            classId, 
            termId, 
            schoolId, 
            createdById: currentUserId, 
            status: 'DRAFT',
            teacherRemark: teacherRemark
          },
          update: { 
            teacherRemark: teacherRemark,
            status: 'DRAFT'
          },
        });

        await tx.resultSubjectScore.upsert({
          where: { resultId_subjectId: { resultId: result.id, subjectId } },
          create: { 
            resultId: result.id, 
            subjectId, 
            firstCA: s.firstCA, 
            secondCA: s.secondCA, 
            thirdCA: s.thirdCA, 
            exam: s.exam, 
            total, 
            grade 
          },
          update: { 
            firstCA: s.firstCA, 
            secondCA: s.secondCA, 
            thirdCA: s.thirdCA, 
            exam: s.exam, 
            total, 
            grade 
          },
        });

        const allScores = await tx.resultSubjectScore.findMany({ where: { resultId: result.id } });
        const totalOverallScore = allScores.reduce((acc, curr) => acc + curr.total, 0);
        const average = allScores.length > 0 ? totalOverallScore / allScores.length : 0;

        await tx.result.update({
          where: { id: result.id },
          data: { totalScore: totalOverallScore, average }
        });
      }
    });
    
    revalidatePath('/admin/results/manage'); 
    revalidatePath('/teacher/dashboard');
    return { success: true };
  } catch (error: any) {
    console.error("TEACHER SAVE ERROR:", error);
    return { error: `Database Error: ${error.message}` };
  }
}

// ==========================================
// 4. TEACHER SUBMIT TO ADMIN
// ==========================================
export async function submitResultsToAdmin(resultIds: string[]) {
  const session = await auth();
  const currentUserId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;

  if (!currentUserId || role !== 'TEACHER') {
    return { error: 'Unauthorized. Only teachers can submit results.' };
  }

  try {
    await db.result.updateMany({
      where: { 
        id: { in: resultIds }, 
        status: 'DRAFT'
      },
      data: { status: 'SUBMITTED' },
    });
    
    revalidatePath('/teacher/dashboard');
    revalidatePath('/admin/results/manage');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to submit results.' };
  }
}

// ==========================================
// 5. FORM TEACHER REMARK
// ==========================================
export async function updateFormTeacherRemark(resultId: string, remark: string) {
  const session = await auth();
  const role = (session?.user as any)?.role;
  
  if (role !== 'TEACHER') {
    return { error: 'Unauthorized. Only teachers can update remarks.' };
  }

  try {
    await db.result.update({
      where: { id: resultId },
      data: { teacherRemark: remark },
    });
    
    revalidatePath('/teacher/form-class');
    revalidatePath('/student/results');
    revalidatePath('/parent');
    return { success: true };
  } catch (error) {
    return { error: 'Failed to save remark.' };
  }
}