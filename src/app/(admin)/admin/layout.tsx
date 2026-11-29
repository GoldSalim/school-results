export const instant = false;

import { requireAdmin } from '@/lib/rbac';
import AdminSidebar from '@/components/admin-sidebar';
import { auth } from '@/lib/auth';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const session = await auth();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar 
        userName={session?.user?.name || 'Admin'} 
        userRole={(session?.user as any)?.role || 'ADMIN'} 
      />
      <main className="flex-1 ml-0 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 w-full overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}