import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getSession, isAdmin } from '@/lib/auth';
import { AuthProvider } from '@/contexts/auth-context';
import { AdminSidebar } from '@/components/admin/admin-sidebar';

export const metadata: Metadata = {
  title: {
    default: 'Admin Dashboard',
    template: '%s | Admin - Holy Infant Choir',
  },
  description: 'Holy Infant Choir System Admin Dashboard',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  if (!isAdmin(session.user)) {
    redirect('/member');
  }

  return (
    <AuthProvider>
      <div className="flex h-screen bg-background">
        <div className="relative">
          <AdminSidebar />
        </div>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
