export const instant = false;

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import TeacherSubmitButton from './submit-button';
import { redirect } from 'next/navigation';

export default async function TeacherDashboard() {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (role !== 'TEACHER') redirect('/login');

  // Fetch ALL DRAFT and SUBMITTED results
  const drafts = await db.result.findMany({
    where: { 
      status: { in: ['DRAFT', 'SUBMITTED'] } 
    },
    include: {
      student: true,
      class: true,
      term: { include: { session: true } },
      scores: { include: { subject: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">Teacher Dashboard</h1>
        <p className="text-sm text-slate-500">Review your saved scores and submit them to the Admin.</p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle>My Draft Results ({drafts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {drafts.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">No drafts found. Go to "Enter Scores" to add results.</p>
          ) : (
            <div className="space-y-4">
              {drafts.map((result) => (
                <div key={result.id} className="border rounded-lg p-4 space-y-3 bg-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg text-[#0A1F44]">{result.student.fullName}</h3>
                      <p className="text-sm text-slate-500">
                        {result.class.name} • {result.term.session.name} - {result.term.name}
                      </p>
                    </div>
                    <TeacherSubmitButton resultId={result.id} />
                  </div>

                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-sm text-left whitespace-nowrap min-w-[500px]">
                      <thead className="text-slate-500 border-b">
                        <tr>
                          <th className="py-2 font-medium">Subject</th>
                          <th className="py-2 font-medium">1st CA</th>
                          <th className="py-2 font-medium">2nd CA</th>
                          <th className="py-2 font-medium">3rd CA</th>
                          <th className="py-2 font-medium">Exam</th>
                          <th className="py-2 font-medium">Total</th>
                          <th className="py-2 font-medium">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {result.scores.map((score) => (
                          <tr key={score.id}>
                            <td className="py-2 font-medium text-[#0A1F44]">{score.subject.name}</td>
                            <td className="py-2">{score.firstCA}</td>
                            <td className="py-2">{score.secondCA}</td>
                            <td className="py-2">{score.thirdCA}</td>
                            <td className="py-2">{score.exam}</td>
                            <td className="py-2 font-bold">{score.total}</td>
                            <td className="py-2 font-bold">{score.grade}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}