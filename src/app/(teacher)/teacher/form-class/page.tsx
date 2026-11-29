export const instant = false;

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { redirect } from 'next/navigation';
import FormClassActions from './form-class-actions';

export default async function FormClassPage() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;

  if (role !== 'TEACHER') redirect('/login');

  // Find the class where this teacher is the Form Teacher
  const myClass = await db.class.findFirst({
    where: { formTeacherId: userId },
    include: {
      students: {
        include: {
          results: {
            where: { status: 'PUBLISHED' }
          }
        }
      }
    }
  });

  if (!myClass) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-[#0A1F44]">Form Class</h1>
        <p className="text-red-500 mt-4">You have not been assigned as a Form Teacher to any class yet. Please contact the Admin.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">Form Class: {myClass.name}</h1>
        <p className="text-sm text-slate-500">Manage your students' overall performance and remarks.</p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle>Student Progress Overview ({myClass.students.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {myClass.students.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">No students in this class yet.</p>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-sm text-left whitespace-nowrap min-w-[600px]">
                <thead className="bg-[#0A1F44] text-white">
                  <tr>
                    <th className="px-4 py-3 font-medium">Student Name</th>
                    <th className="px-4 py-3 font-medium">Admission No.</th>
                    <th className="px-4 py-3 font-medium text-center">Published Terms</th>
                    <th className="px-4 py-3 font-medium text-center">Overall Average</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {myClass.students.map((student) => {
                    const totalAverage = student.results.reduce((acc, res) => acc + (res.average || 0), 0);
                    const overallAvg = student.results.length > 0 ? (totalAverage / student.results.length).toFixed(1) : 'N/A';

                    return (
                      <tr key={student.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-[#0A1F44]">{student.fullName}</td>
                        <td className="px-4 py-3 text-slate-600">{student.admissionNo}</td>
                        <td className="px-4 py-3 text-center">{student.results.length}</td>
                        <td className="px-4 py-3 text-center font-bold">{overallAvg}%</td>
                        <td className="px-4 py-3 text-right">
                           <FormClassActions student={student} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}