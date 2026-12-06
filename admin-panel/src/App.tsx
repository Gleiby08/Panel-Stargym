import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from 'react';
import { FunctionsHttpError, type Session } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from './lib/supabase';
import type {
  AdminSection,
  ClassReservation,
  Coupon,
  GymClass,
  Membership,
  MembershipPlan,
  MemberTag,
  MobilePaymentSettings,
  Profile,
  ProfileTag,
  WorkoutRoutine,
} from './types';
import './App.css';

const navigation: { id: AdminSection; label: string; short: string }[] = [
  { id: 'overview', label: 'Resumen', short: 'RS' },
  { id: 'plans', label: 'Planes', short: 'PL' },
  { id: 'routines', label: 'Rutinas', short: 'RT' },
  { id: 'payment', label: 'Pago móvil', short: 'PM' },
  { id: 'members', label: 'Socios', short: 'SO' },
  { id: 'memberships', label: 'Membresías', short: 'MB' },
  { id: 'classes', label: 'Clases', short: 'CL' },
  { id: 'reservations', label: 'Reservas', short: 'RV' },
  { id: 'coupons', label: 'Cupones', short: 'CP' },
  { id: 'tags', label: 'Etiquetas', short: 'ET' },
];

const sectionInfo: Record<AdminSection, { title: string; description: string }> = {
  overview: {
    title: 'Resumen',
    description: 'Una vista rápida de la información conectada a Stargym.',
  },
  plans: {
    title: 'Planes',
    description: 'Crea, edita y publica las membresías que se muestran en la app.',
  },
  routines: {
    title: 'Rutinas',
    description: 'Administra las rutinas disponibles, su duración y su visibilidad en la app.',
  },
  payment: {
    title: 'Pago móvil',
    description: 'Administra los datos receptores y la tasa BCV usada por la app.',
  },
  members: {
    title: 'Socios',
    description: 'Consulta los perfiles registrados en Stargym.',
  },
  memberships: {
    title: 'Membresías',
    description: 'Asigna planes y actualiza el estado de cada membresía.',
  },
  classes: {
    title: 'Clases',
    description: 'Programa clases y controla su disponibilidad.',
  },
  reservations: {
    title: 'Reservas',
    description: 'Consulta las reservas y actualiza su estado.',
  },
  coupons: {
    title: 'Cupones',
    description: 'Crea y administra códigos de descuento para los socios.',
  },
  tags: {
    title: 'Etiquetas',
    description: 'Crea etiquetas y asígnalas a los socios.',
  },
};

function errorText(error: unknown) {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string' && error.trim()) return error;

  if (typeof error === 'object' && error !== null) {
    const message = 'message' in error ? error.message : null;
    const code = 'code' in error ? error.code : null;
    if (typeof message === 'string' && message.trim()) {
      return typeof code === 'string' && code.trim()
        ? `${message} (${code})`
        : message;
    }
    if (typeof code === 'string' && code.trim()) return `Código de error: ${code}`;
  }

  return 'Ocurrió un error inesperado.';
}

type MemberAccountRequest =
  | { action: 'get'; userId: string }
  | { action: 'update'; userId: string; email?: string; password?: string };

type MemberAccountResponse = { email: string };

async function requestMemberAccount(
  body: MemberAccountRequest,
): Promise<MemberAccountResponse> {
  const { data, error } = await getSupabaseClient().functions.invoke<MemberAccountResponse>(
    'admin-manage-member-account',
    { body },
  );
  if (error) {
    if (error instanceof FunctionsHttpError) {
      let responseBody: unknown;
      try {
        responseBody = await error.context.json();
      } catch {
        throw error;
      }
      if (
        typeof responseBody === 'object' &&
        responseBody !== null &&
        'error' in responseBody &&
        typeof responseBody.error === 'string'
      ) {
        throw new Error(responseBody.error);
      }
    }
    throw error;
  }
  if (!data || typeof data.email !== 'string') {
    throw new Error('La función de administración devolvió una respuesta inválida.');
  }
  return data;
}

function formatDate(value: string | null) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('es-VE', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

function toLocalDateTimeInput(value: string | Date) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('stargym-admin-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [profileError, setProfileError] = useState('');
  const [section, setSection] = useState<AdminSection>('overview');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('stargym-admin-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    const client = getSupabaseClient();
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setProfile(null);
      setProfileLoading(Boolean(nextSession));
      setProfileError('');
      setAuthError('');
      setAuthLoading(false);
    });

    const restoreSession = async () => {
      try {
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        if (active) {
          setProfileLoading(Boolean(data.session));
          setProfile(null);
          setProfileError('');
          setSession(data.session);
        }
      } catch (error) {
        if (active) setAuthError(errorText(error));
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void restoreSession();
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) return;

    let active = true;

    const loadProfile = async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('profiles')
          .select('id, full_name, role, created_at')
          .eq('id', session.user.id)
          .maybeSingle();

        if (error) throw error;
        if (active) setProfile((data as Profile | null) ?? null);
      } catch (error) {
        if (active) setProfileError(errorText(error));
      } finally {
        if (active) setProfileLoading(false);
      }
    };

    void loadProfile();
    return () => {
      active = false;
    };
  }, [session]);

  const signOut = async () => {
    try {
      const { error } = await getSupabaseClient().auth.signOut();
      if (error) throw error;
    } catch (error) {
      setAuthError(errorText(error));
    }
  };

  if (!isSupabaseConfigured) {
    return (
      <GateScreen
        eyebrow="CONFIGURACIÓN"
        title="Conecta Stargym"
        description="Crea admin-panel/.env.local con la URL de tu proyecto Supabase y su publishable key."
        detail="Usa VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. No coloques una service_role key en esta app."
      />
    );
  }

  if (authLoading) {
    return <GateScreen eyebrow="STARGYM ADMIN" title="Cargando sesión…" />;
  }

  if (!session) {
    return <SignInScreen initialError={authError} />;
  }

  if (profileLoading) {
    return <GateScreen eyebrow="STARGYM ADMIN" title="Verificando permisos…" />;
  }

  if (profileError) {
    return (
      <GateScreen
        eyebrow="ACCESO NO DISPONIBLE"
        title="No se pudo validar tu perfil"
        description={profileError}
        action={<button className="button button-secondary" onClick={signOut}>Cerrar sesión</button>}
      />
    );
  }

  if (profile?.role !== 'admin') {
    return (
      <GateScreen
        eyebrow="ACCESO RESTRINGIDO"
        title="Esta cuenta no es administradora"
        description="Pide que un administrador autorizado te asigne el rol desde el SQL Editor de Supabase."
        detail={session.user.email ?? ''}
        action={<button className="button button-secondary" onClick={signOut}>Cerrar sesión</button>}
      />
    );
  }

  return (
    <AdminShell
      section={section}
      setSection={setSection}
      profile={profile}
      email={session.user.email ?? ''}
      theme={theme}
      onToggleTheme={toggleTheme}
      onSignOut={signOut}
    >
      {section === 'overview' && <OverviewPage />}
      {section === 'plans' && <PlansPage />}
      {section === 'routines' && <WorkoutRoutinesPage />}
      {section === 'payment' && <PaymentSettingsPage />}
      {section === 'members' && <MembersPage session={session} />}
      {section === 'memberships' && <MembershipsPage session={session} />}
      {section === 'classes' && <ClassesPage />}
      {section === 'reservations' && <ReservationsPage />}
      {section === 'coupons' && <CouponsPage />}
      {section === 'tags' && <TagsPage />}
    </AdminShell>
  );
}

function GateScreen({
  eyebrow,
  title,
  description,
  detail,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  detail?: string;
  action?: ReactNode;
}) {
  return (
    <main className="gate-screen">
      <section className="gate-card">
        <BrandMark />
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="muted-copy">{description}</p>}
        {detail && <p className="gate-detail">{detail}</p>}
        {action}
      </section>
    </main>
  );
}

function BrandMark() {
  return (
    <div className="brand-lockup">
      <span className="brand-symbol">S</span>
      <span>STARGYM</span>
    </div>
  );
}

function SignInScreen({ initialError }: { initialError: string }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const { error } = await getSupabaseClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    } catch (error) {
      setError(errorText(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="gate-screen">
      <section className="gate-card sign-in-card">
        <BrandMark />
        <p className="eyebrow">PANEL DE ADMINISTRACIÓN</p>
        <h1>Bienvenido</h1>
        <p className="muted-copy">Inicia sesión con tu cuenta administradora de Stargym.</p>
        <form className="form-stack" onSubmit={signIn}>
          <label className="field">
            <span>Correo electrónico</span>
            <input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="field">
            <span>Contraseña</span>
            <input
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {error && <ErrorBanner message={error} />}
          <button className="button button-primary" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Conectando…' : 'Iniciar sesión'}
          </button>
        </form>
        <p className="security-note">Acceso protegido por Supabase Auth y políticas RLS.</p>
      </section>
    </main>
  );
}

function AdminShell({
  section,
  setSection,
  profile,
  email,
  theme,
  onToggleTheme,
  onSignOut,
  children,
}: {
  section: AdminSection;
  setSection: (section: AdminSection) => void;
  profile: Profile;
  email: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const info = sectionInfo[section];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="admin-layout">
      {mobileMenuOpen && (
        <button
          aria-label="Cerrar menú"
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          type="button"
        />
      )}
      <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <BrandMark />
          <button
            aria-label="Cerrar menú"
            className="sidebar-close-button"
            onClick={() => setMobileMenuOpen(false)}
            type="button"
          >
            ✕
          </button>
        </div>
        <p className="sidebar-label">ADMINISTRACIÓN</p>
        <nav className="sidebar-nav" aria-label="Secciones de administración">
          {navigation.map((item) => (
            <button
              aria-current={section === item.id ? 'page' : undefined}
              className={`nav-item ${section === item.id ? 'nav-item-active' : ''}`}
              key={item.id}
              onClick={() => {
                setSection(item.id);
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              <span className="nav-short">{item.short}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-account">
          <div className="avatar">{(profile.full_name || email || 'A').slice(0, 1).toUpperCase()}</div>
          <div className="account-copy">
            <strong>{profile.full_name || 'Administrador'}</strong>
            <span>{email}</span>
          </div>
          <button className="icon-button" onClick={onSignOut} title="Cerrar sesión" type="button">
            Salir
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              aria-expanded={mobileMenuOpen}
              aria-label="Abrir menú"
              className="mobile-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              <span />
              <span />
              <span />
            </button>
            <div>
              <p className="eyebrow">STARGYM · PANEL ADMIN</p>
              <h1>{info.title}</h1>
              <p className="muted-copy">{info.description}</p>
            </div>
          </div>
          <div className="topbar-actions">
            <button
              aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="theme-toggle-button"
              onClick={onToggleTheme}
              type="button"
            >
              {theme === 'dark' ? '☀ Claro' : '🌙 Oscuro'}
            </button>
            <div className="topbar-status"><span /> Backend conectado</div>
          </div>
        </header>
        <section className="page-content">{children}</section>
      </main>
    </div>
  );
}

function PageIntro({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="page-intro">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return <div className="error-banner" role="alert">{message}</div>;
}

function Notice({ children }: { children: ReactNode }) {
  return <div className="success-banner" role="status">{children}</div>;
}

function LoadingState({ label = 'Cargando datos…' }: { label?: string }) {
  return <div className="empty-state"><span className="spinner" />{label}</div>;
}

function EmptyState({ children }: { children: ReactNode }) {
  return <div className="empty-state">{children}</div>;
}

function OverviewPage() {
  const [counts, setCounts] = useState({ members: 0, plans: 0, memberships: 0, classes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadCounts = async () => {
      try {
        const client = getSupabaseClient();
        const results = await Promise.all([
          client.from('profiles').select('id', { count: 'exact', head: true }),
          client.from('membership_plans').select('id', { count: 'exact', head: true }),
          client.from('memberships').select('id', { count: 'exact', head: true }).eq('status', 'active'),
          client.from('classes').select('id', { count: 'exact', head: true }).eq('is_active', true),
        ]);
        const failed = results.find((result) => result.error);
        if (failed?.error) throw failed.error;
        if (active) {
          setCounts({
            members: results[0].count ?? 0,
            plans: results[1].count ?? 0,
            memberships: results[2].count ?? 0,
            classes: results[3].count ?? 0,
          });
        }
      } catch (error) {
        if (active) setError(errorText(error));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadCounts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div className="welcome-panel">
        <div>
          <span className="welcome-pill">GESTIÓN CENTRALIZADA</span>
          <h2>Tu gimnasio, bajo control.</h2>
          <p>Administra desde aquí los datos que la app móvil comparte con Supabase.</p>
        </div>
        <div className="welcome-mark">SG</div>
      </div>
      {error && <ErrorBanner message={error} />}
      {loading ? (
        <LoadingState />
      ) : (
        <div className="stats-grid">
          <StatCard label="Socios registrados" value={counts.members} detail="Perfiles en Supabase" />
          <StatCard label="Planes" value={counts.plans} detail="Planes guardados" />
          <StatCard label="Membresías activas" value={counts.memberships} detail="Estado activo" />
          <StatCard label="Clases disponibles" value={counts.classes} detail="Clases activas" />
        </div>
      )}
      <div className="info-panel">
        <span className="info-mark">i</span>
        <p>Los cambios se guardan en la misma base de datos que usa Stargym. Las pantallas móviles de clases todavía muestran datos de demostración hasta conectarlas a estas tablas.</p>
      </div>
    </>
  );
}

function StatCard({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <article className="stat-card">
      <span className="stat-label">{label}</span>
      <strong>{value}</strong>
      <span className="stat-detail">{detail}</span>
    </article>
  );
}

type PlanDraft = {
  id: string;
  name: string;
  description: string;
  price: string;
  billing_period: string;
  benefits: string;
  is_active: boolean;
  is_sample: boolean;
  sort_order: string;
};

const emptyPlan: PlanDraft = {
  id: '',
  name: '',
  description: '',
  price: '',
  billing_period: 'month',
  benefits: '',
  is_active: true,
  is_sample: false,
  sort_order: '0',
};

function PlansPage() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [draft, setDraft] = useState<PlanDraft>(emptyPlan);
  const [editing, setEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadPlans = useCallback(async () => {
    try {
      const { data, error } = await getSupabaseClient()
        .from('membership_plans')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) throw error;
      setError('');
      setPlans((data ?? []) as MembershipPlan[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPlans();
  }, [loadPlans, reloadKey]);

  const startNew = () => {
    setDraft(emptyPlan);
    setEditing(false);
    setShowForm(true);
    setNotice('');
  };

  const startEdit = (plan: MembershipPlan) => {
    setDraft({
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: String(plan.price),
      billing_period: plan.billing_period,
      benefits: plan.benefits.join('\n'),
      is_active: plan.is_active,
      is_sample: plan.is_sample,
      sort_order: String(plan.sort_order),
    });
    setEditing(true);
    setShowForm(true);
    setNotice('');
  };

  const savePlan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        id: draft.id.trim(),
        name: draft.name.trim(),
        description: draft.description.trim(),
        price: Number(draft.price),
        currency: 'USD',
        billing_period: draft.billing_period,
        benefits: draft.benefits.split('\n').map((item) => item.trim()).filter(Boolean),
        is_active: draft.is_active,
        is_sample: draft.is_sample,
        sort_order: Number(draft.sort_order) || 0,
      };
      const { error } = await getSupabaseClient()
        .from('membership_plans')
        .upsert(payload, { onConflict: 'id' });
      if (error) throw error;
      setNotice(editing ? 'Plan actualizado.' : 'Plan creado.');
      setShowForm(false);
      setLoading(true);
      setError('');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const togglePlan = async (plan: MembershipPlan) => {
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('membership_plans')
        .update({ is_active: !plan.is_active })
        .eq('id', plan.id);
      if (error) throw error;
      setNotice(plan.is_active ? 'Plan desactivado.' : 'Plan activado.');
      setLoading(true);
      setError('');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  return (
    <>
      <PageIntro
        title="Planes publicados"
        description="Los planes deben estar activos y no ser de muestra para mostrarse a los socios."
        action={<button className="button button-primary" onClick={startNew} type="button">＋ Nuevo plan</button>}
      />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      {showForm && (
        <form className="editor-card" onSubmit={savePlan}>
          <div className="editor-heading">
            <h3>{editing ? 'Editar plan' : 'Crear plan'}</h3>
            <button className="text-button" onClick={() => setShowForm(false)} type="button">Cancelar</button>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>ID único</span>
              <input disabled={editing} onChange={(event) => setDraft({ ...draft, id: event.target.value })} required value={draft.id} />
            </label>
            <label className="field">
              <span>Nombre</span>
              <input onChange={(event) => setDraft({ ...draft, name: event.target.value })} required value={draft.name} />
            </label>
            <label className="field">
              <span>Precio (USD)</span>
              <input min="0" onChange={(event) => setDraft({ ...draft, price: event.target.value })} required step="0.01" type="number" value={draft.price} />
            </label>
            <label className="field">
              <span>Periodo</span>
              <select onChange={(event) => setDraft({ ...draft, billing_period: event.target.value })} value={draft.billing_period}>
                <option value="month">Mensual</option>
                <option value="year">Anual</option>
              </select>
            </label>
            <label className="field field-wide">
              <span>Descripción</span>
              <input onChange={(event) => setDraft({ ...draft, description: event.target.value })} value={draft.description} />
            </label>
            <label className="field field-wide">
              <span>Beneficios (uno por línea)</span>
              <textarea onChange={(event) => setDraft({ ...draft, benefits: event.target.value })} rows={3} value={draft.benefits} />
            </label>
            <label className="field">
              <span>Orden de aparición</span>
              <input onChange={(event) => setDraft({ ...draft, sort_order: event.target.value })} step="1" type="number" value={draft.sort_order} />
            </label>
            <label className="check-field">
              <input checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} type="checkbox" />
              <span>Activo</span>
            </label>
            <label className="check-field">
              <input checked={draft.is_sample} onChange={(event) => setDraft({ ...draft, is_sample: event.target.checked })} type="checkbox" />
              <span>Es un plan de muestra</span>
            </label>
          </div>
          <button className="button button-primary" disabled={saving} type="submit">{saving ? 'Guardando…' : 'Guardar plan'}</button>
        </form>
      )}
      {loading ? <LoadingState /> : plans.length === 0 ? <EmptyState>Aún no hay planes en la base de datos.</EmptyState> : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead><tr><th>Plan</th><th>Precio</th><th>Estado</th><th>Visibilidad</th><th /></tr></thead>
              <tbody>
                {plans.map((plan) => (
                  <tr key={plan.id}>
                    <td><strong>{plan.name}</strong><span className="cell-subtitle">{plan.id} · {plan.billing_period === 'year' ? 'Anual' : 'Mensual'}</span></td>
                    <td>{plan.currency} {Number(plan.price).toFixed(2)}</td>
                    <td><StatusPill value={plan.is_active ? 'Activo' : 'Inactivo'} positive={plan.is_active} /></td>
                    <td><StatusPill value={plan.is_sample ? 'Muestra' : 'Publicado'} positive={!plan.is_sample} /></td>
                    <td className="row-actions">
                      <button className="text-button" onClick={() => startEdit(plan)} type="button">Editar</button>
                      <button className="text-button" onClick={() => void togglePlan(plan)} type="button">{plan.is_active ? 'Desactivar' : 'Activar'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

function StatusPill({ value, positive = false }: { value: string; positive?: boolean }) {
  return <span className={`status-pill ${positive ? 'status-positive' : 'status-neutral'}`}>{value}</span>;
}

type WorkoutRoutineDraft = {
  name_es: string;
  name_en: string;
  description: string;
  default_duration_minutes: string;
  is_rest_day: boolean;
  is_active: boolean;
  sort_order: string;
};

const emptyWorkoutRoutine: WorkoutRoutineDraft = {
  name_es: '',
  name_en: '',
  description: '',
  default_duration_minutes: '45',
  is_rest_day: false,
  is_active: true,
  sort_order: '0',
};

function WorkoutRoutinesPage() {
  const [routines, setRoutines] = useState<WorkoutRoutine[]>([]);
  const [draft, setDraft] = useState<WorkoutRoutineDraft>(emptyWorkoutRoutine);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadRoutines = useCallback(async () => {
    try {
      const { data, error } = await getSupabaseClient()
        .from('workout_routines')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('name_es', { ascending: true });
      if (error) throw error;
      setError('');
      setRoutines((data ?? []) as WorkoutRoutine[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRoutines();
  }, [loadRoutines, reloadKey]);

  const startNew = () => {
    setDraft(emptyWorkoutRoutine);
    setEditingId(null);
    setShowForm(true);
    setNotice('');
  };

  const startEdit = (routine: WorkoutRoutine) => {
    setDraft({
      name_es: routine.name_es,
      name_en: routine.name_en,
      description: routine.description,
      default_duration_minutes: String(routine.default_duration_minutes),
      is_rest_day: routine.is_rest_day,
      is_active: routine.is_active,
      sort_order: String(routine.sort_order),
    });
    setEditingId(routine.id);
    setShowForm(true);
    setNotice('');
  };

  const saveRoutine = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    try {
      const payload = {
        name_es: draft.name_es.trim(),
        name_en: draft.name_en.trim(),
        description: draft.description.trim(),
        default_duration_minutes: Number(draft.default_duration_minutes),
        is_rest_day: draft.is_rest_day,
        is_active: draft.is_active,
        sort_order: Number(draft.sort_order) || 0,
      };
      const query = getSupabaseClient().from('workout_routines');
      const result = editingId
        ? await query.update(payload).eq('id', editingId)
        : await query.insert(payload);
      if (result.error) throw result.error;

      setNotice(editingId ? 'Rutina actualizada.' : 'Rutina creada.');
      setShowForm(false);
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const deleteRoutine = async (routine: WorkoutRoutine) => {
    const confirmed = window.confirm(
      `¿Eliminar la rutina "${routine.name_es}"? Dejará de aparecer en la app.`,
    );
    if (!confirmed) return;

    setDeletingId(routine.id);
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('workout_routines')
        .delete()
        .eq('id', routine.id);
      if (error) throw error;
      setNotice('Rutina eliminada.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <PageIntro
        title="Rutinas disponibles"
        description="Administra las opciones que pueden elegir los socios en su plan semanal."
        action={<button className="button button-primary" onClick={startNew} type="button">＋ Nueva rutina</button>}
      />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      {showForm && (
        <form className="editor-card" onSubmit={saveRoutine}>
          <div className="editor-heading">
            <h3>{editingId ? 'Editar rutina' : 'Crear rutina'}</h3>
            <button className="text-button" onClick={() => setShowForm(false)} type="button">Cancelar</button>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Nombre en español</span>
              <input
                maxLength={80}
                onChange={(event) => setDraft({ ...draft, name_es: event.target.value })}
                required
                value={draft.name_es}
              />
            </label>
            <label className="field">
              <span>Nombre en inglés</span>
              <input
                maxLength={80}
                onChange={(event) => setDraft({ ...draft, name_en: event.target.value })}
                value={draft.name_en}
              />
            </label>
            <label className="field field-wide">
              <span>Descripción</span>
              <textarea
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                rows={2}
                value={draft.description}
              />
            </label>
            <label className="field">
              <span>Duración predeterminada (minutos)</span>
              <input
                max="240"
                min="1"
                onChange={(event) => setDraft({ ...draft, default_duration_minutes: event.target.value })}
                required
                type="number"
                value={draft.default_duration_minutes}
              />
            </label>
            <label className="field">
              <span>Orden de aparición</span>
              <input
                onChange={(event) => setDraft({ ...draft, sort_order: event.target.value })}
                step="1"
                type="number"
                value={draft.sort_order}
              />
            </label>
            <label className="check-field">
              <input
                checked={draft.is_rest_day}
                onChange={(event) => setDraft({ ...draft, is_rest_day: event.target.checked })}
                type="checkbox"
              />
              <span>Es un día de descanso (sin temporizador)</span>
            </label>
            <label className="check-field">
              <input
                checked={draft.is_active}
                onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })}
                type="checkbox"
              />
              <span>Activo y visible en la app</span>
            </label>
          </div>
          <button className="button button-primary" disabled={saving} type="submit">
            {saving ? 'Guardando…' : 'Guardar rutina'}
          </button>
        </form>
      )}
      {loading ? <LoadingState /> : routines.length === 0 ? (
        <EmptyState>Aún no hay rutinas en el catálogo.</EmptyState>
      ) : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead><tr><th>Rutina</th><th>Duración</th><th>Estado</th><th>Tipo</th><th /></tr></thead>
              <tbody>
                {routines.map((routine) => (
                  <tr key={routine.id}>
                    <td>
                      <strong>{routine.name_es}</strong>
                      <span className="cell-subtitle">
                        {routine.name_en || routine.name_es} · {routine.description || 'Sin descripción'}
                      </span>
                    </td>
                    <td>{routine.default_duration_minutes} min</td>
                    <td>
                      <StatusPill value={routine.is_active ? 'Activa' : 'Inactiva'} positive={routine.is_active} />
                    </td>
                    <td>{routine.is_rest_day ? 'Descanso' : 'Entrenamiento'}</td>
                    <td className="row-actions">
                      <button className="text-button" onClick={() => startEdit(routine)} type="button">Editar</button>
                      <button
                        className="text-button"
                        disabled={deletingId === routine.id}
                        onClick={() => void deleteRoutine(routine)}
                        type="button"
                      >
                        {deletingId === routine.id ? 'Eliminando…' : 'Eliminar'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

type PaymentDraft = Omit<MobilePaymentSettings, 'id' | 'usd_to_ves_rate'> & {
  usd_to_ves_rate: string;
};

const emptyPayment: PaymentDraft = {
  bank_name: '',
  bank_code: '',
  account_holder: '',
  phone_number: '',
  identity_number: '',
  instructions: '',
  is_active: true,
  usd_to_ves_rate: '',
};

function PaymentSettingsPage() {
  const [draft, setDraft] = useState<PaymentDraft>(emptyPayment);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const { data, error } = await getSupabaseClient()
          .from('mobile_payment_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();
        if (error) throw error;
        if (active && data) {
          const settings = data as MobilePaymentSettings;
          setDraft({
            bank_name: settings.bank_name,
            bank_code: settings.bank_code,
            account_holder: settings.account_holder,
            phone_number: settings.phone_number,
            identity_number: settings.identity_number,
            instructions: settings.instructions,
            is_active: settings.is_active,
            usd_to_ves_rate: settings.usd_to_ves_rate == null ? '' : String(settings.usd_to_ves_rate),
          });
        }
      } catch (error) {
        if (active) setError(errorText(error));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const rate = draft.usd_to_ves_rate.trim();
      const payload = {
        id: 1,
        ...draft,
        usd_to_ves_rate: rate ? Number(rate) : null,
      };
      const { error } = await getSupabaseClient()
        .from('mobile_payment_settings')
        .upsert(payload, { onConflict: 'id' });
      if (error) throw error;
      setNotice('Datos de Pago Móvil guardados.');
    } catch (error) {
      setError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <>
      <PageIntro title="Datos receptores" description="Esta información se comparte con los socios en el apartado de pago." />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      <form className="editor-card" onSubmit={saveSettings}>
        <div className="form-grid">
          <label className="field">
            <span>Banco</span>
            <input onChange={(event) => setDraft({ ...draft, bank_name: event.target.value })} required value={draft.bank_name} />
          </label>
          <label className="field">
            <span>Código bancario</span>
            <input onChange={(event) => setDraft({ ...draft, bank_code: event.target.value })} required value={draft.bank_code} />
          </label>
          <label className="field">
            <span>Titular</span>
            <input onChange={(event) => setDraft({ ...draft, account_holder: event.target.value })} required value={draft.account_holder} />
          </label>
          <label className="field">
            <span>Teléfono de Pago Móvil</span>
            <input onChange={(event) => setDraft({ ...draft, phone_number: event.target.value })} required value={draft.phone_number} />
          </label>
          <label className="field">
            <span>Cédula / RIF</span>
            <input onChange={(event) => setDraft({ ...draft, identity_number: event.target.value })} required value={draft.identity_number} />
          </label>
          <label className="field">
            <span>Tasa BCV (VES por USD)</span>
            <input min="0.0001" onChange={(event) => setDraft({ ...draft, usd_to_ves_rate: event.target.value })} required step="0.0001" type="number" value={draft.usd_to_ves_rate} />
          </label>
          <label className="field field-wide">
            <span>Instrucciones para pagar</span>
            <textarea onChange={(event) => setDraft({ ...draft, instructions: event.target.value })} rows={4} value={draft.instructions} />
          </label>
          <label className="check-field">
            <input checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} type="checkbox" />
            <span>Mostrar estos datos en la app</span>
          </label>
        </div>
        <button className="button button-primary" disabled={saving} type="submit">{saving ? 'Guardando…' : 'Guardar configuración'}</button>
      </form>
      <div className="info-panel">
        <span className="info-mark">i</span>
        <p>Actualiza manualmente la tasa cuando cambie el BCV. Los comprobantes se envían por WhatsApp; no se almacenan ni se verifican desde este panel.</p>
      </div>
    </>
  );
}

const membershipStatusLabels: Record<Membership['status'], string> = {
  active: 'Activa',
  paused: 'Pausada',
  expired: 'Vencida',
  cancelled: 'Cancelada',
};

function membershipEndedByDate(membership: Membership) {
  if (!membership.ends_at) return false;
  const endsAt = Date.parse(membership.ends_at);
  return Number.isFinite(endsAt) && endsAt <= Date.now();
}

function membershipIsExpired(membership: Membership) {
  return membership.status === 'expired' || membershipEndedByDate(membership);
}

function currentMembershipForUser(memberships: Membership[]) {
  const rank = (membership: Membership) => {
    if (membership.status === 'active') return 0;
    if (membership.status === 'paused') return 1;
    if (membership.status === 'cancelled') return 2;
    return 3;
  };

  return [...memberships].sort((left, right) => {
    const rankDiff = rank(left) - rank(right);
    if (rankDiff !== 0) return rankDiff;
    return Date.parse(right.created_at) - Date.parse(left.created_at);
  })[0];
}

function membershipToggleError(error: unknown) {
  const message = errorText(error);
  if (
    message.includes('memberships_one_active_per_user')
    || message.includes('duplicate key')
  ) {
    return 'Este socio ya tiene otra membresía activa. Desactívala primero o renuévala desde Membresías.';
  }
  return message;
}

function defaultMembershipEndsAt(startsAtInput: string, billingPeriod: string) {
  const start = new Date(startsAtInput);
  if (Number.isNaN(start.getTime())) return '';
  const end = new Date(start.getTime());
  if (billingPeriod === 'year') {
    end.setFullYear(end.getFullYear() + 1);
  } else {
    end.setMonth(end.getMonth() + 1);
  }
  return toLocalDateTimeInput(end);
}

function MembersPage({ session }: { session: Session }) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [nameDraft, setNameDraft] = useState('');
  const [accountProfile, setAccountProfile] = useState<Profile | null>(null);
  const [accountEmail, setAccountEmail] = useState('');
  const [accountEmailDraft, setAccountEmailDraft] = useState('');
  const [accountPasswordDraft, setAccountPasswordDraft] = useState('');
  const [accountPasswordConfirm, setAccountPasswordConfirm] = useState('');
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountSaving, setAccountSaving] = useState(false);
  const [activatingProfile, setActivatingProfile] = useState<Profile | null>(null);
  const [activationPlanId, setActivationPlanId] = useState('');
  const [activationStartsAt, setActivationStartsAt] = useState('');
  const [activationEndsAt, setActivationEndsAt] = useState('');
  const [activationSaving, setActivationSaving] = useState(false);
  const [changingMembershipId, setChangingMembershipId] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadProfiles = useCallback(async () => {
    try {
      const client = getSupabaseClient();
      const [profileResult, membershipResult, planResult] = await Promise.all([
        client.from('profiles')
          .select('id, full_name, role, created_at')
          .order('created_at', { ascending: false }),
        client.from('memberships')
          .select('*')
          .order('created_at', { ascending: false }),
        client.from('membership_plans')
          .select('*')
          .order('sort_order'),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (membershipResult.error) throw membershipResult.error;
      if (planResult.error) throw planResult.error;
      setError('');
      setProfiles((profileResult.data ?? []) as Profile[]);
      setMemberships((membershipResult.data ?? []) as Membership[]);
      setPlans((planResult.data ?? []) as MembershipPlan[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles, reloadKey]);

  const saveName = async (profileId: string) => {
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('profiles')
        .update({ full_name: nameDraft.trim() })
        .eq('id', profileId);
      if (error) throw error;
      setEditingId('');
      setNotice('Nombre del socio actualizado.');
      setLoading(true);
      setError('');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  const openAccountEditor = async (profile: Profile) => {
    setError('');
    setNotice('');
    setActivatingProfile(null);
    setAccountProfile(profile);
    setAccountEmail('');
    setAccountEmailDraft('');
    setAccountPasswordDraft('');
    setAccountPasswordConfirm('');
    setAccountLoading(true);
    try {
      const account = await requestMemberAccount({ action: 'get', userId: profile.id });
      setAccountEmail(account.email);
      setAccountEmailDraft(account.email);
    } catch (error) {
      setAccountProfile(null);
      setError(errorText(error));
    } finally {
      setAccountLoading(false);
    }
  };

  const closeAccountEditor = () => {
    setAccountProfile(null);
    setAccountEmailDraft('');
    setAccountPasswordDraft('');
    setAccountPasswordConfirm('');
  };

  const saveAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!accountProfile) return;

    const email = accountEmailDraft.trim();
    const emailChanged = email !== accountEmail;
    const passwordChanged = accountPasswordDraft.length > 0;
    if (passwordChanged && accountPasswordDraft.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (passwordChanged && accountPasswordDraft !== accountPasswordConfirm) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (!emailChanged && !passwordChanged) {
      setError('No hay cambios para guardar.');
      return;
    }

    setAccountSaving(true);
    setError('');
    setNotice('');
    try {
      await requestMemberAccount({
        action: 'update',
        userId: accountProfile.id,
        ...(emailChanged ? { email } : {}),
        ...(passwordChanged ? { password: accountPasswordDraft } : {}),
      });
      setAccountEmail(email);
      setAccountEmailDraft(email);
      setAccountPasswordDraft('');
      setAccountPasswordConfirm('');
      setAccountProfile(null);
      setNotice(
        [
          emailChanged ? 'Correo actualizado inmediatamente.' : '',
          passwordChanged ? 'Contraseña actualizada.' : '',
        ].filter(Boolean).join(' '),
      );
    } catch (error) {
      setError(errorText(error));
    } finally {
      setAccountSaving(false);
    }
  };

  const selectablePlans = plans.filter((plan) => plan.is_active && !plan.is_sample).length > 0
    ? plans.filter((plan) => plan.is_active && !plan.is_sample)
    : plans.filter((plan) => plan.is_active).length > 0
      ? plans.filter((plan) => plan.is_active)
      : plans;

  const openMembershipActivator = (profile: Profile) => {
    setError('');
    setNotice('');
    closeAccountEditor();
    const nowInput = toLocalDateTimeInput(new Date());
    setActivatingProfile(profile);
    setActivationPlanId('');
    setActivationStartsAt(nowInput);
    setActivationEndsAt('');
  };

  const closeMembershipActivator = () => {
    setActivatingProfile(null);
    setActivationPlanId('');
    setActivationStartsAt('');
    setActivationEndsAt('');
  };

  const handleActivationPlanChange = (planId: string) => {
    setActivationPlanId(planId);
    const plan = plans.find((item) => item.id === planId);
    if (!plan) {
      setActivationEndsAt('');
      return;
    }
    if (activationStartsAt) {
      setActivationEndsAt(defaultMembershipEndsAt(activationStartsAt, plan.billing_period));
    }
  };

  const handleActivationStartChange = (startsAt: string) => {
    setActivationStartsAt(startsAt);
    const plan = plans.find((item) => item.id === activationPlanId);
    if (plan && startsAt) {
      setActivationEndsAt(defaultMembershipEndsAt(startsAt, plan.billing_period));
    }
  };

  const activateMemberPlan = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activatingProfile || !activationPlanId || !activationStartsAt) return;

    const startsMs = Date.parse(activationStartsAt);
    const endsMs = activationEndsAt ? Date.parse(activationEndsAt) : null;
    if (!Number.isFinite(startsMs)) {
      setError('Indica una fecha de inicio válida.');
      return;
    }
    if (endsMs !== null && (!Number.isFinite(endsMs) || endsMs <= startsMs)) {
      setError('La fecha de fin debe ser posterior a la fecha de inicio.');
      return;
    }

    setActivationSaving(true);
    setError('');
    setNotice('');
    try {
      const client = getSupabaseClient();
      const staleActiveIds = (membershipsByUser.get(activatingProfile.id) ?? [])
        .filter((item) => item.status === 'active' && membershipEndedByDate(item))
        .map((item) => item.id);
      if (staleActiveIds.length > 0) {
        const { error: expireError } = await client
          .from('memberships')
          .update({ status: 'expired' })
          .in('id', staleActiveIds);
        if (expireError) throw expireError;
      }

      const { error: insertError } = await client.from('memberships').insert({
        user_id: activatingProfile.id,
        plan_id: activationPlanId,
        status: 'active',
        starts_at: new Date(startsMs).toISOString(),
        ends_at: endsMs !== null ? new Date(endsMs).toISOString() : null,
        created_by: session.user.id,
      });
      if (insertError) throw insertError;

      closeMembershipActivator();
      setNotice('Membresía activada.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(membershipToggleError(error));
    } finally {
      setActivationSaving(false);
    }
  };

  const deactivateMembership = async (membership: Membership) => {
    setChangingMembershipId(membership.id);
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('memberships')
        .update({ status: 'paused' })
        .eq('id', membership.id);
      if (error) throw error;
      setNotice('Membresía desactivada.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(membershipToggleError(error));
    } finally {
      setChangingMembershipId('');
    }
  };

  const planNames = new Map(plans.map((plan) => [plan.id, plan.name]));
  const membershipsByUser = new Map<string, Membership[]>();
  for (const membership of memberships) {
    const current = membershipsByUser.get(membership.user_id) ?? [];
    current.push(membership);
    membershipsByUser.set(membership.user_id, current);
  }

  return (
    <>
      <PageIntro
        title="Socios registrados"
        description="Edita los datos de acceso y administra la membresía de cada socio."
      />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      {activatingProfile && (
        <form className="editor-card" onSubmit={activateMemberPlan}>
          <div className="editor-heading">
            <h3>Activar membresía para {activatingProfile.full_name || 'socio'}</h3>
            <button className="text-button" onClick={closeMembershipActivator} type="button">Cancelar</button>
          </div>
          {selectablePlans.length === 0 ? (
            <p className="security-note">No hay planes disponibles. Crea uno en la sección Planes primero.</p>
          ) : (
            <>
              <div className="form-grid">
                <label className="field">
                  <span>Plan</span>
                  <select
                    onChange={(event) => handleActivationPlanChange(event.target.value)}
                    required
                    value={activationPlanId}
                  >
                    <option value="">Selecciona un plan</option>
                    {selectablePlans.map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name} · {plan.currency} {Number(plan.price).toFixed(2)} ({plan.billing_period === 'year' ? 'Anual' : 'Mensual'})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Inicio</span>
                  <input
                    onChange={(event) => handleActivationStartChange(event.target.value)}
                    required
                    type="datetime-local"
                    value={activationStartsAt}
                  />
                </label>
                <label className="field">
                  <span>Fin (opcional)</span>
                  <input
                    onChange={(event) => setActivationEndsAt(event.target.value)}
                    type="datetime-local"
                    value={activationEndsAt}
                  />
                </label>
              </div>
              <button className="button button-primary" disabled={activationSaving} type="submit">
                {activationSaving ? 'Activando…' : 'Activar membresía'}
              </button>
            </>
          )}
        </form>
      )}
      {accountProfile && (
        <form className="editor-card" onSubmit={saveAccount}>
          <div className="editor-heading">
            <h3>Acceso de {accountProfile.full_name || 'socio'}</h3>
            <button className="text-button" onClick={closeAccountEditor} type="button">Cancelar</button>
          </div>
          {accountLoading ? <LoadingState /> : (
            <>
              <div className="form-grid">
                <label className="field">
                  <span>Correo electrónico</span>
                  <input
                    autoComplete="email"
                    onChange={(event) => setAccountEmailDraft(event.target.value)}
                    required
                    type="email"
                    value={accountEmailDraft}
                  />
                </label>
                <label className="field">
                  <span>Nueva contraseña (opcional)</span>
                  <input
                    autoComplete="new-password"
                    minLength={8}
                    onChange={(event) => setAccountPasswordDraft(event.target.value)}
                    placeholder="Deja vacío para conservarla"
                    type="password"
                    value={accountPasswordDraft}
                  />
                </label>
                {accountPasswordDraft && (
                  <label className="field">
                    <span>Confirmar nueva contraseña</span>
                    <input
                      autoComplete="new-password"
                      onChange={(event) => setAccountPasswordConfirm(event.target.value)}
                      required
                      type="password"
                      value={accountPasswordConfirm}
                    />
                  </label>
                )}
              </div>
              <p className="security-note">
                El correo se cambia inmediatamente. La contraseña actual nunca se muestra; si la cambias, comparte la nueva contraseña con el socio de forma segura.
              </p>
              <button className="button button-primary" disabled={accountSaving} type="submit">
                {accountSaving ? 'Guardando…' : 'Guardar acceso'}
              </button>
            </>
          )}
        </form>
      )}
      {loading ? <LoadingState /> : profiles.length === 0 ? <EmptyState>No hay perfiles registrados.</EmptyState> : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead><tr><th>Socio</th><th>ID de usuario</th><th>Rol</th><th>Membresía</th><th>Registro</th><th /></tr></thead>
              <tbody>
                {profiles.map((profile) => {
                  const membership = currentMembershipForUser(membershipsByUser.get(profile.id) ?? []);
                  const membershipExpired = membership ? membershipIsExpired(membership) : false;
                  const canDeactivate = Boolean(membership && membership.status === 'active' && !membershipExpired);
                  const planName = membership ? planNames.get(membership.plan_id) : undefined;
                  return (
                    <tr key={profile.id}>
                      <td>
                        {editingId === profile.id ? (
                          <input className="inline-input" onChange={(event) => setNameDraft(event.target.value)} value={nameDraft} />
                        ) : <strong>{profile.full_name || 'Sin nombre'}</strong>}
                      </td>
                      <td className="id-cell">{profile.id}</td>
                      <td><StatusPill value={profile.role === 'admin' ? 'Admin' : 'Socio'} positive={profile.role === 'admin'} /></td>
                      <td>
                        {profile.role !== 'member' ? '—' : membership ? (
                          <div className="membership-cell">
                            <StatusPill
                              value={membershipExpired ? 'Vencida' : membershipStatusLabels[membership.status]}
                              positive={membership.status === 'active' && !membershipExpired}
                            />
                            <span className="cell-subtitle">
                              {planName ? `${planName} · ` : ''}Hasta {formatDate(membership.ends_at)}
                            </span>
                            {canDeactivate ? (
                              <button
                                className="membership-toggle"
                                disabled={changingMembershipId === membership.id}
                                onClick={() => void deactivateMembership(membership)}
                                type="button"
                              >
                                {changingMembershipId === membership.id
                                  ? 'Actualizando…'
                                  : 'Desactivar membresía'}
                              </button>
                            ) : (
                              <button
                                className="membership-toggle"
                                onClick={() => openMembershipActivator(profile)}
                                type="button"
                              >
                                Activar membresía
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="membership-cell">
                            <StatusPill value="Sin membresía" positive={false} />
                            <button
                              className="membership-toggle"
                              onClick={() => openMembershipActivator(profile)}
                              type="button"
                            >
                              Activar membresía
                            </button>
                          </div>
                        )}
                      </td>
                      <td>{formatDate(profile.created_at)}</td>
                      <td className="row-actions">
                        {editingId === profile.id ? (
                          <>
                            <button className="text-button" onClick={() => void saveName(profile.id)} type="button">Guardar</button>
                            <button className="text-button" onClick={() => setEditingId('')} type="button">Cancelar</button>
                          </>
                        ) : (
                          <>
                            <button
                              className="text-button"
                              onClick={() => { setEditingId(profile.id); setNameDraft(profile.full_name); }}
                              type="button"
                            >
                              Editar nombre
                            </button>
                            {profile.role === 'member' && (
                              <button
                                className="text-button"
                                onClick={() => void openAccountEditor(profile)}
                                type="button"
                              >
                                Correo / contraseña
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <p className="security-note">
        Asigna, activa o desactiva la membresía de cada socio directamente desde esta lista. Los cambios de correo y contraseña usan una función protegida; los roles siguen controlados desde Supabase.
      </p>
    </>
  );
}

type MembershipDraft = {
  user_id: string;
  plan_id: string;
  starts_at: string;
  ends_at: string;
};

function MembershipsPage({ session }: { session: Session }) {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [draft, setDraft] = useState<MembershipDraft>({
    user_id: '',
    plan_id: '',
    starts_at: '',
    ends_at: '',
  });
  const [pendingStatus, setPendingStatus] = useState<Record<string, Membership['status']>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const client = getSupabaseClient();
      const [membershipResult, profileResult, planResult] = await Promise.all([
        client.from('memberships').select('*').order('created_at', { ascending: false }),
        client.from('profiles').select('id, full_name, role, created_at').order('full_name'),
        client.from('membership_plans').select('*').order('sort_order'),
      ]);
      if (membershipResult.error) throw membershipResult.error;
      if (profileResult.error) throw profileResult.error;
      if (planResult.error) throw planResult.error;
      setError('');
      setMemberships((membershipResult.data ?? []) as Membership[]);
      setProfiles((profileResult.data ?? []) as Profile[]);
      setPlans((planResult.data ?? []) as MembershipPlan[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, reloadKey]);

  const createMembership = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        user_id: draft.user_id,
        plan_id: draft.plan_id,
        status: 'active' as const,
        starts_at: new Date(draft.starts_at).toISOString(),
        ends_at: draft.ends_at ? new Date(draft.ends_at).toISOString() : null,
        created_by: session.user.id,
      };
      const { error } = await getSupabaseClient().from('memberships').insert(payload);
      if (error) throw error;
      setNotice('Membresía creada.');
      setDraft({ user_id: '', plan_id: '', starts_at: '', ends_at: '' });
      setLoading(true);
      setError('');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const saveMembershipStatus = async (membership: Membership) => {
    const status = pendingStatus[membership.id] ?? membership.status;
    if (status === membership.status) return;
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('memberships')
        .update({ status })
        .eq('id', membership.id);
      if (error) throw error;
      setNotice('Estado de membresía actualizado.');
      setLoading(true);
      setError('');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  const profileNames = new Map(profiles.map((profile) => [profile.id, profile.full_name || profile.id]));
  const planNames = new Map(plans.map((plan) => [plan.id, plan.name]));

  return (
    <>
      <PageIntro title="Membresías" description="Asigna un plan a un socio y administra su estado." />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      <form className="editor-card" onSubmit={createMembership}>
        <div className="editor-heading"><h3>Asignar membresía</h3></div>
        <div className="form-grid">
          <label className="field">
            <span>Socio</span>
            <select onChange={(event) => setDraft({ ...draft, user_id: event.target.value })} required value={draft.user_id}>
              <option value="">Selecciona un socio</option>
              {profiles.map((profile) => <option key={profile.id} value={profile.id}>{profile.full_name || profile.id}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Plan</span>
            <select onChange={(event) => setDraft({ ...draft, plan_id: event.target.value })} required value={draft.plan_id}>
              <option value="">Selecciona un plan</option>
              {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} · USD {Number(plan.price).toFixed(2)}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Inicio</span>
            <input onChange={(event) => setDraft({ ...draft, starts_at: event.target.value })} required type="datetime-local" value={draft.starts_at} />
          </label>
          <label className="field">
            <span>Fin (opcional)</span>
            <input onChange={(event) => setDraft({ ...draft, ends_at: event.target.value })} type="datetime-local" value={draft.ends_at} />
          </label>
        </div>
        <button className="button button-primary" disabled={saving || profiles.length === 0 || plans.length === 0} type="submit">{saving ? 'Guardando…' : 'Crear membresía'}</button>
      </form>
      {loading ? <LoadingState /> : memberships.length === 0 ? <EmptyState>No hay membresías registradas.</EmptyState> : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead><tr><th>Socio</th><th>Plan</th><th>Vigencia</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {memberships.map((membership) => (
                  <tr key={membership.id}>
                    <td><strong>{profileNames.get(membership.user_id) ?? membership.user_id}</strong><span className="cell-subtitle">{membership.user_id}</span></td>
                    <td>{planNames.get(membership.plan_id) ?? membership.plan_id}</td>
                    <td>{formatDate(membership.starts_at)}<span className="cell-subtitle">Hasta {formatDate(membership.ends_at)}</span></td>
                    <td>
                      <select
                        aria-label={`Estado de membresía para ${profileNames.get(membership.user_id) ?? membership.user_id}`}
                        className="compact-select"
                        onChange={(event) => setPendingStatus({ ...pendingStatus, [membership.id]: event.target.value as Membership['status'] })}
                        value={pendingStatus[membership.id] ?? membership.status}
                      >
                        <option value="active">Activa</option>
                        <option value="paused">Pausada</option>
                        <option value="expired">Vencida</option>
                        <option value="cancelled">Cancelada</option>
                      </select>
                    </td>
                    <td><button className="text-button" onClick={() => void saveMembershipStatus(membership)} type="button">Guardar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

type ClassDraft = {
  name: string;
  coach_name: string;
  starts_at: string;
  duration_minutes: string;
  capacity: string;
  location: string;
  is_active: boolean;
};

const emptyClass = (): ClassDraft => ({
  name: '',
  coach_name: '',
  starts_at: '',
  duration_minutes: '45',
  capacity: '20',
  location: '',
  is_active: true,
});

function ClassesPage() {
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [draft, setDraft] = useState<ClassDraft>(emptyClass());
  const [editingId, setEditingId] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadClasses = useCallback(async () => {
    try {
      const { data, error } = await getSupabaseClient()
        .from('classes')
        .select('*')
        .order('starts_at', { ascending: true });
      if (error) throw error;
      setError('');
      setClasses((data ?? []) as GymClass[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadClasses();
  }, [loadClasses, reloadKey]);

  const editClass = (gymClass: GymClass) => {
    setDraft({
      name: gymClass.name,
      coach_name: gymClass.coach_name,
      starts_at: toLocalDateTimeInput(gymClass.starts_at),
      duration_minutes: String(gymClass.duration_minutes),
      capacity: String(gymClass.capacity),
      location: gymClass.location,
      is_active: gymClass.is_active,
    });
    setEditingId(gymClass.id);
    setShowForm(true);
  };

  const saveClass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        name: draft.name.trim(),
        coach_name: draft.coach_name.trim(),
        starts_at: new Date(draft.starts_at).toISOString(),
        duration_minutes: Number(draft.duration_minutes),
        capacity: Number(draft.capacity),
        location: draft.location.trim(),
        is_active: draft.is_active,
      };
      const query = getSupabaseClient().from('classes');
      const { error } = editingId
        ? await query.update(payload).eq('id', editingId)
        : await query.insert(payload);
      if (error) throw error;
      setNotice(editingId ? 'Clase actualizada.' : 'Clase creada.');
      setShowForm(false);
      setEditingId('');
      setDraft(emptyClass());
      setLoading(true);
      setError('');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const startNew = () => {
    setDraft(emptyClass());
    setEditingId('');
    setShowForm(true);
  };

  return (
    <>
      <PageIntro
        title="Horario de clases"
        description="Las clases se guardan en Supabase; la app móvil debe conectarse a esta tabla para mostrarlas."
        action={<button className="button button-primary" onClick={startNew} type="button">＋ Nueva clase</button>}
      />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      {showForm && (
        <form className="editor-card" onSubmit={saveClass}>
          <div className="editor-heading">
            <h3>{editingId ? 'Editar clase' : 'Crear clase'}</h3>
            <button className="text-button" onClick={() => setShowForm(false)} type="button">Cancelar</button>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Nombre de la clase</span>
              <input onChange={(event) => setDraft({ ...draft, name: event.target.value })} required value={draft.name} />
            </label>
            <label className="field">
              <span>Instructor</span>
              <input onChange={(event) => setDraft({ ...draft, coach_name: event.target.value })} value={draft.coach_name} />
            </label>
            <label className="field">
              <span>Fecha y hora</span>
              <input onChange={(event) => setDraft({ ...draft, starts_at: event.target.value })} required type="datetime-local" value={draft.starts_at} />
            </label>
            <label className="field">
              <span>Duración (minutos)</span>
              <input min="1" onChange={(event) => setDraft({ ...draft, duration_minutes: event.target.value })} required type="number" value={draft.duration_minutes} />
            </label>
            <label className="field">
              <span>Capacidad</span>
              <input min="1" onChange={(event) => setDraft({ ...draft, capacity: event.target.value })} required type="number" value={draft.capacity} />
            </label>
            <label className="field">
              <span>Ubicación</span>
              <input onChange={(event) => setDraft({ ...draft, location: event.target.value })} value={draft.location} />
            </label>
            <label className="check-field">
              <input checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} type="checkbox" />
              <span>Clase activa</span>
            </label>
          </div>
          <button className="button button-primary" disabled={saving} type="submit">{saving ? 'Guardando…' : 'Guardar clase'}</button>
        </form>
      )}
      {loading ? <LoadingState /> : classes.length === 0 ? <EmptyState>No hay clases creadas.</EmptyState> : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead><tr><th>Clase</th><th>Fecha</th><th>Duración / cupos</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {classes.map((gymClass) => (
                  <tr key={gymClass.id}>
                    <td><strong>{gymClass.name}</strong><span className="cell-subtitle">{gymClass.coach_name || 'Sin instructor'} · {gymClass.location || 'Sin ubicación'}</span></td>
                    <td>{formatDate(gymClass.starts_at)}</td>
                    <td>{gymClass.duration_minutes} min · {gymClass.capacity} plazas</td>
                    <td><StatusPill value={gymClass.is_active ? 'Activa' : 'Inactiva'} positive={gymClass.is_active} /></td>
                    <td><button className="text-button" onClick={() => editClass(gymClass)} type="button">Editar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

function ReservationsPage() {
  const [reservations, setReservations] = useState<ClassReservation[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [classes, setClasses] = useState<GymClass[]>([]);
  const [pendingStatus, setPendingStatus] = useState<Record<string, ClassReservation['status']>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const client = getSupabaseClient();
      const [reservationResult, profileResult, classResult] = await Promise.all([
        client.from('class_reservations').select('*').order('created_at', { ascending: false }),
        client.from('profiles').select('id, full_name, role, created_at'),
        client.from('classes').select('*'),
      ]);
      if (reservationResult.error) throw reservationResult.error;
      if (profileResult.error) throw profileResult.error;
      if (classResult.error) throw classResult.error;
      setError('');
      setReservations((reservationResult.data ?? []) as ClassReservation[]);
      setProfiles((profileResult.data ?? []) as Profile[]);
      setClasses((classResult.data ?? []) as GymClass[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, reloadKey]);

  const saveStatus = async (reservation: ClassReservation) => {
    const status = pendingStatus[reservation.id] ?? reservation.status;
    if (status === reservation.status) return;
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('class_reservations')
        .update({ status })
        .eq('id', reservation.id);
      if (error) throw error;
      setNotice('Reserva actualizada.');
      setLoading(true);
      setError('');
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  const profileNames = new Map(profiles.map((profile) => [profile.id, profile.full_name || profile.id]));
  const classNames = new Map(classes.map((gymClass) => [gymClass.id, gymClass.name]));

  return (
    <>
      <PageIntro title="Reservas de clases" description="Puedes cancelar o restaurar reservas. La actualización está limitada a administradores por RLS." />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      {loading ? <LoadingState /> : reservations.length === 0 ? <EmptyState>No hay reservas registradas.</EmptyState> : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead><tr><th>Socio</th><th>Clase</th><th>Reserva</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation.id}>
                    <td><strong>{profileNames.get(reservation.user_id) ?? reservation.user_id}</strong><span className="cell-subtitle">{reservation.user_id}</span></td>
                    <td>{classNames.get(reservation.class_id) ?? reservation.class_id}</td>
                    <td>{formatDate(reservation.created_at)}</td>
                    <td>
                      <select
                        aria-label={`Estado de reserva para ${profileNames.get(reservation.user_id) ?? reservation.user_id}`}
                        className="compact-select"
                        onChange={(event) => setPendingStatus({ ...pendingStatus, [reservation.id]: event.target.value as ClassReservation['status'] })}
                        value={pendingStatus[reservation.id] ?? reservation.status}
                      >
                        <option value="booked">Reservada</option>
                        <option value="cancelled">Cancelada</option>
                      </select>
                    </td>
                    <td><button className="text-button" onClick={() => void saveStatus(reservation)} type="button">Guardar</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

type CouponDraft = {
  code: string;
  description: string;
  discount_type: 'percent' | 'fixed';
  discount_value: string;
  max_uses: string;
  expires_at: string;
  is_active: boolean;
  apply_to_all: boolean;
};

const emptyCouponDraft: CouponDraft = {
  code: '',
  description: '',
  discount_type: 'percent',
  discount_value: '10',
  max_uses: '',
  expires_at: '',
  is_active: true,
  apply_to_all: false,
};

function generateCouponCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `STAR-${suffix}`;
}

function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [draft, setDraft] = useState<CouponDraft>(emptyCouponDraft);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadCoupons = useCallback(async () => {
    try {
      const { data, error } = await getSupabaseClient()
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setError('');
      setCoupons((data ?? []) as Coupon[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons, reloadKey]);

  const startEdit = (coupon: Coupon) => {
    setEditingId(coupon.id);
    setDraft({
      code: coupon.code,
      description: coupon.description,
      discount_type: coupon.discount_type,
      discount_value: String(coupon.discount_value),
      max_uses: coupon.max_uses === null ? '' : String(coupon.max_uses),
      expires_at: coupon.expires_at ? toLocalDateTimeInput(coupon.expires_at) : '',
      is_active: coupon.is_active,
      apply_to_all: Boolean(coupon.apply_to_all),
    });
    setNotice('');
    setError('');
  };

  const resetForm = () => {
    setEditingId('');
    setDraft(emptyCouponDraft);
  };

  const saveCoupon = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanCode = draft.code.trim().toUpperCase().replace(/\s+/g, '');
    const discountValue = Number(draft.discount_value);
    const maxUses = draft.max_uses.trim() ? Number(draft.max_uses) : null;

    if (cleanCode.length < 2 || cleanCode.length > 40) {
      setError('El código debe tener entre 2 y 40 caracteres.');
      return;
    }
    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      setError('El valor del descuento debe ser mayor a 0.');
      return;
    }
    if (draft.discount_type === 'percent' && discountValue > 100) {
      setError('El descuento porcentual no puede superar el 100%.');
      return;
    }
    if (maxUses !== null && (!Number.isInteger(maxUses) || maxUses <= 0)) {
      setError('El límite de usos debe ser un número entero mayor a 0.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');
    try {
      const payload = {
        code: cleanCode,
        description: draft.description.trim(),
        discount_type: draft.discount_type,
        discount_value: discountValue,
        max_uses: maxUses,
        expires_at: draft.expires_at ? new Date(draft.expires_at).toISOString() : null,
        is_active: draft.is_active,
        apply_to_all: draft.apply_to_all,
      };
      const client = getSupabaseClient();
      const { error } = editingId
        ? await client.from('coupons').update(payload).eq('id', editingId)
        : await client.from('coupons').insert(payload);
      if (error) throw error;
      setNotice(editingId ? 'Cupón actualizado.' : 'Cupón creado.');
      resetForm();
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      const message = errorText(error);
      setError(
        message.includes('duplicate key') || message.includes('23505')
          ? 'Ya existe un cupón con ese código.'
          : message,
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (coupon: Coupon) => {
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('coupons')
        .update({ is_active: !coupon.is_active })
        .eq('id', coupon.id);
      if (error) throw error;
      setNotice(coupon.is_active ? 'Cupón desactivado.' : 'Cupón activado.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  const toggleApplyToAll = async (coupon: Coupon) => {
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('coupons')
        .update({ apply_to_all: !coupon.apply_to_all })
        .eq('id', coupon.id);
      if (error) throw error;
      setNotice(
        !coupon.apply_to_all
          ? 'Cupón activado automáticamente para todos los usuarios.'
          : 'Cupón cambiado a solo por código.',
      );
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  const deleteCoupon = async (coupon: Coupon) => {
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('coupons')
        .delete()
        .eq('id', coupon.id);
      if (error) throw error;
      if (editingId === coupon.id) resetForm();
      setNotice('Cupón eliminado.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  return (
    <>
      <PageIntro title="Cupones de descuento" description="Crea códigos promocionales por porcentaje o monto fijo." />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}
      <form className="editor-card" onSubmit={saveCoupon}>
        <div className="editor-heading">
          <h3>{editingId ? 'Editar cupón' : 'Nuevo cupón'}</h3>
          <div className="row-actions">
            <button
              className="text-button"
              onClick={() => setDraft({ ...draft, code: generateCouponCode() })}
              type="button"
            >
              Generar código
            </button>
            {editingId && (
              <button className="text-button" onClick={resetForm} type="button">
                Cancelar edición
              </button>
            )}
          </div>
        </div>
        <div className="form-grid">
          <label className="field">
            <span>Código</span>
            <input
              maxLength={40}
              onChange={(event) => setDraft({ ...draft, code: event.target.value.toUpperCase() })}
              placeholder="EJ: STARGYM20"
              required
              value={draft.code}
            />
          </label>
          <label className="field">
            <span>Tipo de descuento</span>
            <select
              onChange={(event) => setDraft({ ...draft, discount_type: event.target.value as 'percent' | 'fixed' })}
              value={draft.discount_type}
            >
              <option value="percent">Porcentaje (%)</option>
              <option value="fixed">Monto fijo (USD)</option>
            </select>
          </label>
          <label className="field">
            <span>{draft.discount_type === 'percent' ? 'Porcentaje (%)' : 'Monto (USD)'}</span>
            <input
              min="0.01"
              onChange={(event) => setDraft({ ...draft, discount_value: event.target.value })}
              required
              step="0.01"
              type="number"
              value={draft.discount_value}
            />
          </label>
          <label className="field">
            <span>Límite de usos (opcional)</span>
            <input
              min="1"
              onChange={(event) => setDraft({ ...draft, max_uses: event.target.value })}
              placeholder="Ilimitado"
              step="1"
              type="number"
              value={draft.max_uses}
            />
          </label>
          <label className="field">
            <span>Vence (opcional)</span>
            <input
              onChange={(event) => setDraft({ ...draft, expires_at: event.target.value })}
              type="datetime-local"
              value={draft.expires_at}
            />
          </label>
          <label className="field">
            <span>Descripción (opcional)</span>
            <input
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              placeholder="Promoción de bienvenida"
              value={draft.description}
            />
          </label>
          <label className="check-field">
            <input
              checked={draft.is_active}
              onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })}
              type="checkbox"
            />
            <span>Cupón activo</span>
          </label>
          <label className="check-field">
            <input
              checked={draft.apply_to_all}
              onChange={(event) => setDraft({ ...draft, apply_to_all: event.target.checked })}
              type="checkbox"
            />
            <span>Aplicar automáticamente a todos los usuarios</span>
          </label>
        </div>
        <button className="button button-primary" disabled={saving} type="submit">
          {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear cupón'}
        </button>
      </form>
      {loading ? <LoadingState /> : coupons.length === 0 ? <EmptyState>No hay cupones creados todavía.</EmptyState> : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descuento</th>
                  <th>Usos</th>
                  <th>Vence</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td>
                      <strong>{coupon.code}</strong>
                      {coupon.apply_to_all && <span className="cell-subtitle">Automático para todos</span>}
                      {coupon.description && <span className="cell-subtitle">{coupon.description}</span>}
                    </td>
                    <td>
                      {coupon.discount_type === 'percent'
                        ? `${Number(coupon.discount_value)}%`
                        : `USD ${Number(coupon.discount_value).toFixed(2)}`}
                    </td>
                    <td>{coupon.uses_count} / {coupon.max_uses ?? 'Ilimitado'}</td>
                    <td>{coupon.expires_at ? formatDate(coupon.expires_at) : 'Sin vencimiento'}</td>
                    <td><StatusPill value={coupon.is_active ? 'Activo' : 'Inactivo'} positive={coupon.is_active} /></td>
                    <td className="row-actions">
                      <button className="text-button" onClick={() => startEdit(coupon)} type="button">Editar</button>
                      <button className="text-button" onClick={() => void toggleActive(coupon)} type="button">
                        {coupon.is_active ? 'Desactivar' : 'Activar'}
                      </button>
                      <button className="text-button" onClick={() => void toggleApplyToAll(coupon)} type="button">
                        {coupon.apply_to_all ? 'Solo por código' : 'Aplicar a todos'}
                      </button>
                      <button className="text-button" onClick={() => void deleteCoupon(coupon)} type="button">Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

function TagsPage() {
  const [tags, setTags] = useState<MemberTag[]>([]);
  const [profileTags, setProfileTags] = useState<ProfileTag[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [tagName, setTagName] = useState('');
  const [tagColor, setTagColor] = useState('#7540c9');
  const [tagIconFile, setTagIconFile] = useState<File | null>(null);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedTagId, setSelectedTagId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const client = getSupabaseClient();
      const [tagsResult, profileTagsResult, profilesResult] = await Promise.all([
        client.from('member_tags').select('*').order('created_at', { ascending: false }),
        client.from('profile_tags').select('*').order('created_at', { ascending: false }),
        client.from('profiles').select('id, full_name, role, created_at').order('full_name'),
      ]);
      if (tagsResult.error) throw tagsResult.error;
      if (profileTagsResult.error) throw profileTagsResult.error;
      if (profilesResult.error) throw profilesResult.error;
      setError('');
      setTags((tagsResult.data ?? []) as MemberTag[]);
      setProfileTags((profileTagsResult.data ?? []) as ProfileTag[]);
      setProfiles((profilesResult.data ?? []) as Profile[]);
    } catch (error) {
      setError(errorText(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData, reloadKey]);

  const createTag = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanName = tagName.trim();
    if (!cleanName) {
      setError('Escribe un nombre para la etiqueta.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');
    try {
      const client = getSupabaseClient();
      let iconUrl: string | null = null;
      if (tagIconFile) {
        const ext = tagIconFile.name.split('.').pop()?.toLowerCase() || 'png';
        const filePath = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadError } = await client.storage
          .from('tag-icons')
          .upload(filePath, tagIconFile, {
            contentType: tagIconFile.type || 'image/png',
            upsert: true,
          });
        if (uploadError) throw uploadError;
        const { data: publicData } = client.storage.from('tag-icons').getPublicUrl(filePath);
        iconUrl = publicData.publicUrl;
      }

      const { error } = await client
        .from('member_tags')
        .insert({ name: cleanName, color: tagColor, icon_url: iconUrl });
      if (error) throw error;
      setTagName('');
      setTagIconFile(null);
      setNotice('Etiqueta creada.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      const message = errorText(error);
      setError(
        message.includes('duplicate key') || message.includes('23505')
          ? 'Ya existe una etiqueta con ese nombre.'
          : message,
      );
    } finally {
      setSaving(false);
    }
  };

  const assignTag = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedUserId || !selectedTagId) return;

    setSaving(true);
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('profile_tags')
        .insert({ user_id: selectedUserId, tag_id: selectedTagId });
      if (error) throw error;
      setNotice('Etiqueta asignada al socio.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      const message = errorText(error);
      setError(
        message.includes('duplicate key') || message.includes('23505')
          ? 'Este socio ya tiene esa etiqueta.'
          : message,
      );
    } finally {
      setSaving(false);
    }
  };

  const removeTagFromUser = async (profileTagId: string) => {
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('profile_tags')
        .delete()
        .eq('id', profileTagId);
      if (error) throw error;
      setNotice('Etiqueta quitada del socio.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  const deleteTag = async (tagId: string) => {
    setError('');
    setNotice('');
    try {
      const { error } = await getSupabaseClient()
        .from('member_tags')
        .delete()
        .eq('id', tagId);
      if (error) throw error;
      if (selectedTagId === tagId) setSelectedTagId('');
      setNotice('Etiqueta eliminada.');
      setLoading(true);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setError(errorText(error));
    }
  };

  const tagsById = new Map(tags.map((tag) => [tag.id, tag]));
  const profileNames = new Map(profiles.map((profile) => [profile.id, profile.full_name || profile.id]));

  return (
    <>
      <PageIntro title="Etiquetas de socios" description="Crea etiquetas personalizadas y asígnalas a cualquier socio." />
      {error && <ErrorBanner message={error} />}
      {notice && <Notice>{notice}</Notice>}

      <form className="editor-card" onSubmit={createTag}>
        <div className="editor-heading"><h3>Nueva etiqueta</h3></div>
        <div className="form-grid">
          <label className="field">
            <span>Nombre</span>
            <input
              maxLength={40}
              onChange={(event) => setTagName(event.target.value)}
              placeholder="Ej: VIP, Principiante, Mañana"
              required
              value={tagName}
            />
          </label>
          <label className="field">
            <span>Color</span>
            <input
              onChange={(event) => setTagColor(event.target.value)}
              type="color"
              value={tagColor}
            />
          </label>
          <label className="field field-wide">
            <span>Ícono (imagen opcional)</span>
            <input
              accept="image/*"
              onChange={(event) => setTagIconFile(event.target.files?.[0] ?? null)}
              type="file"
            />
          </label>
        </div>
        <button className="button button-primary" disabled={saving} type="submit">
          {saving ? 'Guardando…' : 'Crear etiqueta'}
        </button>
        {tags.length > 0 && (
          <div className="tag-list">
            {tags.map((tag) => (
              <span className="tag-chip" key={tag.id} style={{ borderColor: tag.color }}>
                {tag.icon_url ? (
                  <img alt="" className="tag-icon" src={tag.icon_url} />
                ) : (
                  <span className="tag-dot" style={{ background: tag.color }} />
                )}
                <span>{tag.name}</span>
                <button
                  aria-label={`Eliminar etiqueta ${tag.name}`}
                  className="tag-remove-btn"
                  onClick={() => void deleteTag(tag.id)}
                  type="button"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </form>

      <form className="editor-card" onSubmit={assignTag}>
        <div className="editor-heading"><h3>Asignar etiqueta a un socio</h3></div>
        <div className="form-grid">
          <label className="field">
            <span>Socio</span>
            <select onChange={(event) => setSelectedUserId(event.target.value)} required value={selectedUserId}>
              <option value="">Selecciona un socio</option>
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.full_name || profile.id}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Etiqueta</span>
            <select onChange={(event) => setSelectedTagId(event.target.value)} required value={selectedTagId}>
              <option value="">Selecciona una etiqueta</option>
              {tags.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button className="button button-primary" disabled={saving || profiles.length === 0 || tags.length === 0} type="submit">
          {saving ? 'Asignando…' : 'Asignar etiqueta'}
        </button>
      </form>

      {loading ? <LoadingState /> : profileTags.length === 0 ? <EmptyState>Aún no hay etiquetas asignadas a socios.</EmptyState> : (
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Socio</th>
                  <th>Etiqueta</th>
                  <th>Asignada</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {profileTags.map((assignment) => {
                  const tag = tagsById.get(assignment.tag_id);
                  return (
                    <tr key={assignment.id}>
                      <td><strong>{profileNames.get(assignment.user_id) ?? assignment.user_id}</strong></td>
                      <td>
                        {tag ? (
                          <span className="tag-chip" style={{ borderColor: tag.color }}>
                            {tag.icon_url ? (
                              <img alt="" className="tag-icon" src={tag.icon_url} />
                            ) : (
                              <span className="tag-dot" style={{ background: tag.color }} />
                            )}
                            <span>{tag.name}</span>
                          </span>
                        ) : assignment.tag_id}
                      </td>
                      <td>{formatDate(assignment.created_at)}</td>
                      <td>
                        <button className="text-button" onClick={() => void removeTagFromUser(assignment.id)} type="button">
                          Quitar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
