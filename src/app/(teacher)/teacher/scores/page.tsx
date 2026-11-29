export const instant = false;

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import TeacherScoreForm from './teacher-score-form';
import { redirect } from 'next/navigation';

export default async function TeacherScoresPage() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;

  if (role !== 'TEACHER') redirect('/login');

  // Fetch the classes and subjects this specific teacher is assigned to
  const assignments = await db.teacherAssignment.findMany({
    where: { teacherId: userId },
    include: {
      class: true,
      subject: true,
    },
  });

  // Fetch the current term (so they don't have to select it)
  const currentTerm = await db.term.findFirst({
    where: { session: { schoolId: (session?.user as any)?.schoolId, isCurrent: true } },
    include: { session: true }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">Enter Scores</h1>
        <p className="text-sm text-slate-500">Select your assignment to enter or update scores.</p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle>My Subject Assignments</CardTitle>
        </CardHeader>
        <CardContent>
          {assignments.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              You have not been assigned to any subjects or classes yet. Please contact the Admin.
            </p>
          ) : (
            <TeacherScoreForm assignments={assignments} termId={currentTerm?.id || ''} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}