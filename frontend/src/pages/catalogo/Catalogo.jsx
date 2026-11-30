import { useCallback, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import Alert from '../../components/Alert';
import BackButton from '../../components/BackButton';
import CourseCard from '../../components/CourseCard';
import MisCursosRow from '../../components/MisCursosRow';
import Navbar from '../../components/Navbar';
import Pagination from '../../components/Pagination';
import UserGreeting from '../../components/UserGreeting';
import useAuth from '../../hooks/useAuth';
import useCatalogo from '../../hooks/useCatalogo';
import useFetch from '../../hooks/useFetch';
import { listarCategorias } from '../../services/CursoService';
import { listarMisCursos } from '../../services/InscripcionService';
import { getApiError } from '../../utils/apiError';

const chipStyles = (active) =>
  `shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
    active
      ? 'border-[#325827] bg-[#325827] text-white'
      : 'border-slate-300 bg-white text-slate-700 hover:border-[#325827] hover:text-[#325827]'
  }`;

const Catalogo = () => {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const isStudent = user?.rol === 'estudiante';
  const { q, categoria, cursos, pagination, loading, error, isEmpty } = useCatalogo();

  const fetchCategorias = useCallback(() => listarCategorias(), []);
  const { data: categorias } = useFetch(fetchCategorias, []);
  const opciones = useMemo(() => ['', ...(categorias ?? [])], [categorias]);

  // Inscripciones del estudiante, para marcar las tarjetas de sus cursos.
  const fetchInscripciones = useCallback(
    () => (isStudent ? listarMisCursos() : Promise.resolve([])),
    [isStudent]
  );
  const { data: misCursos, loading: loadingMisCursos } = useFetch(fetchInscripciones, [isStudent]);
  const inscripcionesPorCurso = useMemo(
    () => new Map((misCursos ?? []).map((item) => [item.curso?.id, item])),
    [misCursos]
  );

  // Cambiar un filtro siempre vuelve a la página 1, salvo que el cambio sea de página.
  const updateFilters = (changes) => {
    const params = new URLSearchParams(searchParams);

    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    if (!('page' in changes)) {
      params.delete('page');
    }

    setSearchParams(params);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {pathname !== '/' && <BackButton fallback="/" className="mb-4" />}

        {/* Para estudiantes: saludo, luego sus cursos (fila horizontal) y la oferta. */}
        {isStudent && <UserGreeting user={user} />}

        {isStudent && <MisCursosRow items={misCursos ?? []} loading={loadingMisCursos} />}

        <header className={isStudent ? 'mt-8' : undefined}>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Cursos disponibles</h1>
          <p className="mt-1 text-sm text-slate-600">
            {q ? `Resultados para “${q}”` : 'Explora el catálogo y empieza cuando quieras.'}
          </p>
        </header>

        <div
          className="mt-6 flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Categorías"
        >
          {opciones.map((opcion) => (
            <button
              key={opcion || 'todas'}
              type="button"
              role="tab"
              aria-selected={opcion === categoria}
              onClick={() => updateFilters({ categoria: opcion })}
              className={chipStyles(opcion === categoria)}
            >
              {opcion || 'Todas'}
            </button>
          ))}
        </div>

        {loading && <p className="mt-8 text-sm text-slate-500">Cargando cursos…</p>}

        {error && (
          <div className="mt-8">
            <Alert>{getApiError(error, 'No se pudo cargar el catálogo.')}</Alert>
          </div>
        )}

        {isEmpty && (
          <div className="mt-8">
            <Alert type="info">No encontramos cursos con esos filtros.</Alert>
          </div>
        )}

        {!loading && !error && cursos.length > 0 && (
          <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cursos.map((curso) => (
              <CourseCard
                key={curso.id}
                curso={curso}
                inscripcion={inscripcionesPorCurso.get(curso.id)}
              />
            ))}
          </section>
        )}

        {pagination && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            onChange={(nextPage) => updateFilters({ page: String(nextPage) })}
          />
        )}
      </main>
    </div>
  );
};

export default Catalogo;
