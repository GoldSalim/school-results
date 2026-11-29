export const instant = false;

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import TeacherUploadForm from './teacher-upload-form';

export default async function TeacherUploadPage({ searchParams }: { searchParams: Promise<{ subjectId?: string, classId?: string, termId?: string }> }) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const schoolId = (session?.user as any)?.schoolId;
  
  if (!userId || !schoolId) redirect('/login');

  const { subjectId, classId, termId } = await searchParams;
  if (!subjectId || !classId || !termId) redirect('/teacher/dashboard');

  // Verify assignment
  const assignment = await db.teacherAssignment.findFirst({
    where: { teacherId: userId, subjectId, classId },
    include: { subject: true, class: true }
  });

  if (!assignment) return <p className="p-8 text-red-500">You are not authorized to enter scores for this class/subject.</p>;

  // Fetch students
  const students = await db.student.findMany({
    where: { classId, schoolId },
    orderBy: { fullName: 'asc' }
  });

  // Fetch existing results for THIS SUBJECT ONLY
  const existingResults = await db.result.findMany({
    where: { classId, termId },
    include: { scores: { where: { subjectId } } }
  });

  // Map existing results to simple object
  const initialScores: Record<string, any> = {};
  students.forEach(student => {
    const existing = existingResults.find(r => r.studentId === student.id);
    const score = existing?.scores[0];
    initialScores[student.id] = {
      firstCA: score?.firstCA ? String(score.firstCA) : '',
      secondCA: score?.secondCA ? String(score.secondCA) : '',
      thirdCA: score?.thirdCA ? String(score.thirdCA) : '',
      exam: score?.exam ? String(score.exam) : '',
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">{assignment.subject.name} - {assignment.class.name}</h1>
        <p className="text-sm text-slate-500">Enter scores for the selected term. Do not leave without saving.</p>
      </div>
      <TeacherUploadForm 
        students={students} 
        subjectId={subjectId} 
        classId={classId} 
        termId={termId} 
        initialScores={initialScores}
      />
    </div>
  );
}