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

    if (!classId) return NextResponse.json([]);

    // Verify the teacher is actually assigned to this class
    const assignment = await db.teacherAssignment.findFirst({
      where: { teacherId: userId, classId }
    });

    if (!assignment) {
      return NextResponse.json({ error: 'You are not assigned to this class.' }, { status: 403 });
    }

    // Fetch the students
    const students = await db.student.findMany({
      where: { 
        schoolId: (session?.user as any)?.schoolId, 
        classId 
      },
      orderBy: { fullName: 'asc' },
    });
    
    return NextResponse.json(students);
  } catch (error) {
    console.error("Teacher API Error:", error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}