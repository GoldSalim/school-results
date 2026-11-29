import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const session = await auth();
    const userId = (session?.user as any)?.id;
    const role = (session?.user as any)?.role;

    if (!userId || role !== 'TEACHER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const url = new URL(req.url);
    const classId = url.searchParams.get('classId');
    const subjectId = url.searchParams.get('subjectId');
    const termId = url.searchParams.get('termId');

    if (!classId || !subjectId || !termId) return NextResponse.json([]);

    // Fetch existing scores for this class/subject/term
    const existingScores = await db.resultSubjectScore.findMany({
      where: {
        subjectId,
        result: {
          classId,
          termId,
          schoolId: (session?.user as any)?.schoolId,
        },
      },
      include: {
        result: { select: { studentId: true } }
      }
    });

    // Map to a simple object for the frontend: { studentId: { firstCA, secondCA, thirdCA, exam } }
    const scoreMap: Record<string, any> = {};
    existingScores.forEach((score) => {
      scoreMap[score.result.studentId] = {
        firstCA: score.firstCA.toString(),
        secondCA: score.secondCA.toString(),
        thirdCA: score.thirdCA.toString(),
        exam: score.exam.toString(),
      };
    });

    return NextResponse.json(scoreMap);
  } catch (error) {
    console.error("Fetch Scores Error:", error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}