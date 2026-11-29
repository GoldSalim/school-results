import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/rbac';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createAnnouncement } from '@/server/actions/announcements';

export default async function AnnouncementsPage() {
  const { schoolId } = await requireAdmin();
  const announcements = await db.announcement.findMany({
    where: { schoolId },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0A1F44]">Announcements</h1>
        <p className="text-sm text-slate-500">Post alerts that will show on the student and parent portals.</p>
      </div>
      
      <Card className="border-slate-200 shadow-sm">
        <CardHeader><CardTitle>Post New Announcement</CardTitle></CardHeader>
        <CardContent>
          <form action={async (formData) => {
            'use server';
            await createAnnouncement(formData);
          }} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Title</label>
              <input name="title" required className="w-full border rounded px-3 py-2 mt-1" placeholder="e.g., Resumption Date" />
            </div>
            <div>
              <label className="block text-sm font-medium">Message</label>
              <textarea name="content" required className="w-full border rounded px-3 py-2 h-24 mt-1" placeholder="School resumes on..."></textarea>
            </div>
            <button className="bg-[#0A1F44] text-white px-4 py-2 rounded font-medium hover:bg-opacity-90">Post Announcement</button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {announcements.map((a) => (
          <Card key={a.id} className="border-slate-200 shadow-sm">
            <CardHeader><CardTitle>{a.title}</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{a.content}</p>
              <p className="text-xs text-slate-400 mt-4">{a.createdAt.toLocaleDateString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}