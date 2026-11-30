import { Link } from 'react-router';
import Navbar from '../../components/Navbar';
import useAuth from '../../hooks/useAuth';

const ROLE_CARDS = {
  estudiante: [
    {
      to: '/cursos',
      label: 'Explorar catálogo',
      description: 'Descubre cursos publicados, filtra por categoría e inscríbete.',
      icon: (
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      ),
    },
    {
      to: '/mis-cursos',
      label: 'Mis cursos',
      description: 'Continúa tus lecciones y revisa tu porcentaje de avance.',
      icon: (
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
  ],
  instructor: [
    {
      to: '/instructor/cursos',
      label: 'Mis cursos',
      description: 'Gestiona tus cursos, edita lecciones, publica y consulta el panel.',
      icon: (
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      ),
    },
    {
      to: '/instructor/cursos/nuevo',
      label: 'Crear nuevo curso',
      description: 'Crea un curso en borrador y agrega contenido y cuestionarios.',
      icon: (
        <svg
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      ),
    },
  ],
};

const PROFILE_CARD = {
  to: '/perfil',
  label: 'Ver mi perfil',
  description: 'Consulta y actualiza tu nombre, correo electrónico o contraseña.',
  icon: (
    <svg
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  ),
};

const Dashboard = () => {
  const { user } = useAuth();
  const cards = [...(ROLE_CARDS[user?.rol] ?? []), PROFILE_CARD];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <header>
          <h1 className="text-3xl font-bold text-slate-900">
            Hola, {user?.nombre ?? 'estudiante'}
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Tu rol en MiniAula es <strong className="capitalize">{user?.rol}</strong>. Elige una
            opción para empezar.
          </p>
        </header>

        <section className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="group flex min-h-40 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#325827] hover:shadow-md"
            >
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#325827]/10 text-[#325827] transition group-hover:bg-[#325827] group-hover:text-white">
                  {card.icon}
                </div>
                <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-[#325827]">
                  {card.label}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">{card.description}</p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#325827]">
                Abrir <span aria-hidden="true">&rarr;</span>
              </span>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
