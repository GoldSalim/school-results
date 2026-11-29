import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await auth();
    const userId = (session?.user as any)?.id;
    const schoolId = (session?.user as any)?.schoolId;

    if (!userId || !schoolId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { classId, subjectId, termId, scores } = await req.json();

    // Verify teacher assignment
    const assignment = await db.teacherAssignment.findFirst({
      where: { teacherId: userId, subjectId, classId }
    });
    if (!assignment) return NextResponse.json({ error: 'Not authorized for this subject' }, { status: 403 });

    await db.$transaction(async (tx) => {
      for (const s of scores) {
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

        // 1. Find or Create the Result (Without overwriting existing data)
        const result = await tx.result.upsert({
          where: { studentId_termId: { studentId: s.studentId, termId } },
          create: { 
            studentId: s.studentId, 
            classId, 
            termId, 
            schoolId, 
            createdById: userId, 
            status: 'DRAFT' 
          },
          update: {}, // DO NOTHING ON UPDATE - Prevents overwriting other subjects
        });

        // 2. Save ONLY this specific subject's score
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

        // 3. Recalculate the overall average for the student
        const allScores = await tx.resultSubjectScore.findMany({ where: { resultId: result.id } });
        const totalOverallScore = allScores.reduce((acc, curr) => acc + curr.total, 0);
        const average = allScores.length > 0 ? totalOverallScore / allScores.length : 0;

        await tx.result.update({
          where: { id: result.id },
          data: { totalScore: totalOverallScore, average }
        });
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("TEACHER SAVE ERROR:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}