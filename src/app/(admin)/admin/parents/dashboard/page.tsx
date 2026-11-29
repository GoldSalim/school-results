export const instant = false;

import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { redirect } from 'next/navigation';

export default async function ParentDashboard() {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const role = (session?.user as any)?.role;

  if (role !== 'PARENT') redirect('/login');

  const parent = await db.parent.findUnique({
    where: { userId },
    include: { 
      children: {
        include: { class: true, results: { where: { status: 'PUBLISHED' } } }
      }
    }
  });

  if (!parent) return <p>Parent record not found.</p>;

  // Fetch School Announcements
  const announcements = await db.announcement.findMany({
    where: { schoolId: parent.schoolId },
    orderBy: { createdAt: 'desc' },
    take: 3,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#0A1F44]">Welcome, {parent.fullName}</h1>

      {announcements.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-3">
          <h3 className="font-bold text-amber-800">📢 Latest Announcements</h3>
          {announcements.map((a) => (
            <div key={a.id} className="bg-white p-3 rounded-lg shadow-sm">
              <p className="font-semibold text-sm text-[#0A1F44]">{a.title}</p>
              <p className="text-sm text-slate-600 mt-1">{a.content}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {parent.children.map((child) => (
          <Card key={child.id} className="border-slate-200 shadow-sm">
            <CardHeader className="bg-slate-50 border-b">
              <CardTitle>{child.fullName}</CardTitle>
              <p className="text-sm text-slate-500">{child.class.name} • Adm: {child.admissionNo}</p>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-sm mb-4">Published Results: <strong>{child.results.length}</strong></p>
              <a href={`/parent/results/${child.id}`} className="inline-flex bg-[#0A1F44] text-white px-4 py-2 rounded text-sm font-medium">
                View Results
              </a>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}