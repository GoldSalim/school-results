export const instant = false;

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

export default async function Home() {
  const session = await auth();
  
  if (!session?.user) {
    redirect('/login');
  }
  
  const role = (session.user as any).role;
  
  if (role === 'ADMIN') {
    redirect('/admin/dashboard');
  } else if (role === 'TEACHER') {
    redirect('/teacher/dashboard');
  } else if (role === 'PARENT') {
    redirect('/parent/dashboard');
  } else {
    redirect('/student/dashboard');
  }
}