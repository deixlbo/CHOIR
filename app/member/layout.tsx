import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getSession } from '@/lib/auth';
import { AuthProvider } from '@/contexts/auth-context';
import { MemberSidebar } from '@/components/member/member-sidebar';

export const metadata: Metadata = {
  title: {
    default: 'Member Portal',
    template: '%s | Member - Holy Infant Choir',
  },
  description: 'Holy Infant Choir System Member Portal',
};

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return (
    <AuthProvider>
      <div className="flex h-screen bg-background">
        <div className="relative">
          <MemberSidebar />
        </div>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </AuthProvider>
  );
}
