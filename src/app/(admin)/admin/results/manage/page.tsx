export const instant = false;

import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import PublishDialog from './publish-dialog'; // Make sure this is imported

export default async function ManageResultsPage() {
  const { schoolId } = await requireAdmin();

  // FIX: Fetch ALL results that are not PUBLISHED
  const results = await db.result.findMany({
    where: { 
      schoolId,
      status: { not: 'PUBLISHED' }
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
        <h1 className="text-2xl font-bold text-[#0A1F44]">Manage Results</h1>
        <p className="text-sm text-slate-500">Review results submitted by teachers before publishing.</p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle>Pending Results ({results.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {results.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">No pending results found.</p>
          ) : (
            <div className="space-y-4">
              {results.map((result) => (
                <div key={result.id} className="border rounded-lg p-4 space-y-3 bg-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg text-[#0A1F44]">{result.student.fullName}</h3>
                      <p className="text-sm text-slate-500">
                        {result.class.name} • {result.term.session.name} - {result.term.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        result.status === 'SUBMITTED' 
                          ? 'bg-blue-50 text-blue-700 border-blue-200' 
                          : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                      }`}>
                        {result.status === 'SUBMITTED' ? 'Submitted by Teacher' : 'Draft'}
                      </span>
                      <PublishDialog resultId={result.id} />
                    </div>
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
                            <td className={`py-2 font-bold ${
                              score.grade.startsWith('A') ? 'text-green-600' :
                              score.grade.startsWith('B') ? 'text-blue-600' :
                              score.grade.startsWith('C') ? 'text-yellow-600' :
                              score.grade.startsWith('D') || score.grade.startsWith('E') ? 'text-orange-500' :
                              'text-red-600'
                            }`}>
                              {score.grade}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-slate-50 border-t font-bold">
                        <tr>
                          <td className="py-2" colSpan={5}>Overall Average</td>
                          <td className="py-2" colSpan={2}>{result.average?.toFixed(1) || '0'}%</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  
                  <div className="bg-slate-50 p-3 rounded text-sm text-slate-600">
                    <p><strong>Teacher's Remark:</strong> {result.teacherRemark || 'None'}</p>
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