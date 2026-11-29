import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import TeacherForm from './teacher-form';

export default async function TeachersPage() {
  const { schoolId } = await requireAdmin();

  const [teachers, classes, subjects] = await Promise.all([
    db.user.findMany({
      where: { schoolId, role: 'TEACHER' },
      include: { teacherAssignments: { include: { class: true, subject: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    db.class.findMany({ where: { schoolId }, orderBy: { name: 'asc' } }),
    db.subject.findMany({ where: { schoolId }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">Teachers</h1>
        <p className="text-sm text-slate-500">Manage teacher accounts and subject assignments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Teacher Form */}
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

        {/* Teacher List */}
        <div className="lg:col-span-2">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle>Teacher Directory ({teachers.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {teachers.length === 0 ? (
                <p className="text-sm text-slate-500 py-4 text-center">No teachers created yet.</p>
              ) : (
                <div className="divide-y">
                  {teachers.map((teacher) => (
                    <div key={teacher.id} className="py-4">
                      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                        <div>
                          <h3 className="font-semibold text-[#0A1F44]">{teacher.name}</h3>
                          <p className="text-sm text-slate-500">{teacher.email}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {teacher.teacherAssignments.map((assign) => (
                            <span key={assign.id} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-md">
                              {assign.subject.name} • {assign.class.name}
                            </span>
                          ))}
                        </div>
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