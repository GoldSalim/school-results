export const instant = false;

import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createParent } from '@/server/actions/parents';

export default async function ParentsPage() {
  const { schoolId } = await requireAdmin();
  
  const parents = await db.parent.findMany({
    where: { schoolId },
    include: { children: true },
  });

  // Fetch students who don't have a parent yet (to link them)
  const unlinkedStudents = await db.student.findMany({
    where: { schoolId, parentId: null },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#0A1F44]">Parents</h1>
      
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardHeader><CardTitle>Add Parent</CardTitle></CardHeader>
          <CardContent>
            <form action={async (formData) => { 'use server'; await createParent(formData); }} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Full Name</label>
                <input name="fullName" required className="w-full border rounded px-3 py-2 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Email (For Login)</label>
                <input name="email" type="email" required className="w-full border rounded px-3 py-2 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Phone</label>
                <input name="phone" className="w-full border rounded px-3 py-2 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">Password</label>
                <input name="password" type="password" required className="w-full border rounded px-3 py-2 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1">Link Children</label>
                <div className="border rounded p-2 max-h-40 overflow-y-auto space-y-1">
                  {unlinkedStudents.length === 0 ? (
                    <p className="text-xs text-slate-500">All students are linked.</p>
                  ) : (
                    unlinkedStudents.map(s => (
                      <label key={s.id} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name="studentIds" value={s.id} />
                        {s.fullName} ({s.admissionNo})
                      </label>
                    ))
                  )}
                </div>
              </div>
              <button className="w-full bg-[#0A1F44] text-white py-2 rounded font-medium">Create Parent Account</button>
            </form>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle>Parent Directory ({parents.length})</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              {parents.map((p) => (
                <div key={p.id} className="border p-4 rounded-lg">
                  <h3 className="font-bold text-[#0A1F44]">{p.fullName}</h3>
                  <p className="text-sm text-slate-500">{p.email}</p>
                  <div className="mt-2 text-sm">
                    <strong>Children:</strong> {p.children.map(c => c.fullName).join(', ') || 'None linked'}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}