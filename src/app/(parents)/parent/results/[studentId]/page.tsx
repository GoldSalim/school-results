export const instant = false;

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

function getOrdinal(n: number) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default async function ParentChildResultsPage({ params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params;
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;

  if (role !== 'PARENT') redirect('/login');

  const parent = await db.parent.findUnique({
    where: { userId },
    include: { children: { where: { id: studentId }, include: { class: true } } }
  });

  if (!parent || parent.children.length === 0) {
    return <p className="text-red-500">You are not authorized to view this student's results.</p>;
  }

  const child = parent.children[0];

  const results = await db.result.findMany({
    where: { studentId: child.id, status: 'PUBLISHED' },
    include: {
      term: { include: { session: true } },
      scores: { include: { subject: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/parent/dashboard" className="p-2 bg-white rounded-full shadow-sm hover:bg-slate-50 border">
          <ArrowLeft className="h-5 w-5 text-[#0A1F44]" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-[#0A1F44]">{child.fullName}'s Results</h1>
          <p className="text-sm text-slate-500">{child.class.name} • Adm No: {child.admissionNo}</p>
        </div>
      </div>

      {results.length === 0 ? (
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="py-12 text-center">
            <p className="text-slate-500">No published results found yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {results.map((result) => {
            const totalScore = result.scores.reduce((acc, curr) => acc + curr.total, 0);
            const average = result.scores.length > 0 ? (totalScore / result.scores.length).toFixed(1) : '0';
            
            return (
              <Card key={result.id} className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50 border-b flex flex-row items-center justify-between">
                  <CardTitle>{result.term.session.name} - {result.term.name}</CardTitle>
                  <a 
                    href={`/api/report-card/${result.id}`} 
                    target="_blank"
                    className="text-sm bg-[#0A1F44] text-white px-3 py-1.5 rounded hover:bg-opacity-90 transition"
                  >
                    Download PDF
                  </a>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-sm text-left whitespace-nowrap min-w-[600px]">
                      <thead className="bg-white text-slate-500 border-b">
                        <tr>
                          <th className="px-6 py-3 font-medium">Subject</th>
                          <th className="px-6 py-3 font-medium">1st CA</th>
                          <th className="px-6 py-3 font-medium">2nd CA</th>
                          <th className="px-6 py-3 font-medium">3rd CA</th>
                          <th className="px-6 py-3 font-medium">Exam</th>
                          <th className="px-6 py-3 font-medium">Total</th>
                          <th className="px-6 py-3 font-medium">Grade</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {result.scores.map((score) => (
                          <tr key={score.id} className="hover:bg-slate-50">
                            <td className="px-6 py-3 font-medium">{score.subject.name}</td>
                            <td className="px-6 py-3">{score.firstCA}</td>
                            <td className="px-6 py-3">{score.secondCA}</td>
                            <td className="px-6 py-3">{score.thirdCA}</td>
                            <td className="px-6 py-3">{score.exam}</td>
                            <td className="px-6 py-3 font-bold">{score.total}</td>
                            <td className="px-6 py-3">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${
                                score.grade.startsWith('A') ? 'bg-green-100 text-green-700' :
                                score.grade.startsWith('B') ? 'bg-blue-100 text-blue-700' :
                                score.grade.startsWith('C') ? 'bg-yellow-100 text-yellow-700' :
                                score.grade.startsWith('D') || score.grade.startsWith('E') ? 'bg-orange-100 text-orange-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {score.grade}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 border-t font-bold">
                        <tr>
                          <td className="px-6 py-3" colSpan={5}>Overall Average</td>
                          <td className="px-6 py-3" colSpan={2}>{average}%</td>
                        </tr>
                        {result.position && (
                          <tr className="border-t">
                            <td className="px-6 py-3 text-[#0A1F44]" colSpan={5}>Position in Class</td>
                            <td className="px-6 py-3 text-[#0A1F44]" colSpan={2}>
                              {getOrdinal(result.position)} out of {result.totalStudentsInClass}
                            </td>
                          </tr>
                        )}
                      </tfoot>
                    </table>
                  </div>

                  <div className="bg-white p-6 border-t space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0A1F44]">Class Teacher's Remark:</p>
                      <p className="text-sm text-slate-600">{result.teacherRemark || 'No remark provided.'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0A1F44]">Principal's Remark:</p>
                      <p className="text-sm text-slate-600">{result.principalRemark || 'No remark provided.'}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}