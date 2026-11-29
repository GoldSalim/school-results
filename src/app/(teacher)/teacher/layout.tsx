export const instant = false;

import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { signOut } from '@/lib/auth';
import TeacherSidebar from '@/components/teacher-sidebar';

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  
  if (!session?.user || (session.user as any).role !== 'TEACHER') {
    redirect('/login');
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <TeacherSidebar teacherName={session.user.name || 'Teacher'} />
      <main className="flex-1 ml-0 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 w-full overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}