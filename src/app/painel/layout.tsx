import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '@/lib/auth/actions';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { PainelSidebar } from '@/components/layout/PainelSidebar';

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redireciona se não autenticado
  if (!user) redirect('/entrar');

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, avatar_url')
    .eq('id', user.id)
    .single();

  // Cliente admin para checar papéis e existência de perfil profissional
  const adminClient = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const [{ data: roleRow }, { data: profRow }] = await Promise.all([
    adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .in('role', ['owner', 'admin', 'moderator'])
      .maybeSingle(),
    adminClient
      .from('professional_profiles')
      .select('slug')
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  const isAdminOrMod = !!roleRow;
  const hasProfessionalProfile = !!profRow;

  async function handleSignOut() {
    'use server';
    await signOut();
    redirect('/');
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#07090f]">
      {/* Sidebar Interativa com Mobile Drawer */}
      <PainelSidebar
        user={{ email: user.email }}
        profile={profile}
        isAdminOrMod={isAdminOrMod}
        hasProfessionalProfile={hasProfessionalProfile}
        profSlug={profRow?.slug}
        onSignOut={handleSignOut}
      />

      {/* Conteúdo principal */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-6xl w-full" id="main-content">
        {children}
      </main>
    </div>
  );
}
