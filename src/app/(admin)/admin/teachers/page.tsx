import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import TeacherForm from './teacher-form';
import TeacherActions from './teacher-actions';

export default async function AdminTeachersPage() {
  const { schoolId } = await requireAdmin();

  const [classes, subjects] = await Promise.all([
    db.class.findMany({ where: { schoolId }, orderBy: { name: 'asc' } }),
    db.subject.findMany({ where: { schoolId }, orderBy: { name: 'asc' } }),
  ]);

  const teachers = await db.user.findMany({
    where: { schoolId, role: 'TEACHER' },
    include: { teacherAssignments: { include: { subject: true, class: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">Manage Teachers</h1>
        <p className="text-sm text-slate-500">Add teachers and assign them to classes and subjects.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card className="border-slate-200 shadow-sm h-fit">
            <CardHeader>
              <CardTitle>Add New Teacher</CardTitle>
            </CardHeader>
            <CardContent>
              <TeacherForm classes={classes} subjects={subjects} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle>Teacher List ({teachers.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {teachers.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No teachers added yet.</p>
              ) : (
                <div className="divide-y">
                  {teachers.map((t) => (
                    <div key={t.id} className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 px-4 hover:bg-slate-50 transition-colors">
                      
                      <div>
                        <h3 className="font-semibold text-[#0A1F44]">{t.name}</h3>
                        <p className="text-sm text-slate-500">{t.email}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {t.teacherAssignments.map((a) => (
                            <span key={a.id} className="text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded">
                              {a.subject.name} • {a.class.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-2 md:mt-0">
                        <TeacherActions teacher={t} classes={classes} subjects={subjects} />
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}