import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router';
import Alert from '../../components/Alert';
import BackButton from '../../components/BackButton';
import CategoryFilter from '../../components/CategoryFilter';
import CourseSearch from '../../components/CourseSearch';
import Navbar from '../../components/Navbar';
import CursoPortada from '../../components/CursoPortada';
import useFetch from '../../hooks/useFetch';
import { listarMisCursos } from '../../services/InscripcionService';
import { getApiError } from '../../utils/apiError';
import { getActionLabel } from '../../utils/cursoProgreso';

const MisCursos = () => {
  const fetchMisCursos = useCallback(() => listarMisCursos(), []);
  const { data: inscripciones, loading, error, isEmpty } = useFetch(fetchMisCursos, []);
  const [categoria, setCategoria] = useState('');

  const lista = useMemo(() => inscripciones ?? [], [inscripciones]);
  const totalInscripciones = lista.length;

  // Categorías válidas: las de los cursos en los que ya está inscrito.
  const categorias = useMemo(
    () =>
      [...new Set(lista.map((item) => item.curso?.categoria).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [lista]
  );

  const visibles = useMemo(
    () => (categoria ? lista.filter((item) => item.curso?.categoria === categoria) : lista),
    [lista, categoria]
  );

  const hayFiltro = Boolean(categoria);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-8">
        <BackButton fallback="/cursos" className="mb-4" />

        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Mis cursos</h1>
        <p className="mt-1 text-sm text-slate-600">
          {!loading && !error
            ? `${totalInscripciones} ${totalInscripciones === 1 ? 'curso inscrito' : 'cursos inscritos'}`
            : 'Tu avance en cada curso en el que estás inscrito.'}
        </p>

        {!loading && !error && totalInscripciones > 0 && (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CategoryFilter categorias={categorias} value={categoria} onChange={setCategoria} />
            <CourseSearch items={lista} />
          </div>
        )}

        {loading && <p className="mt-6 text-sm text-slate-500">Cargando tus cursos…</p>}

        {error && (
          <div className="mt-6">
            <Alert>{getApiError(error, 'No se pudieron cargar tus cursos.')}</Alert>
          </div>
        )}

        {isEmpty && (
          <div className="mt-6">
            <Alert type="info">Todavía no estás inscrito en ningún curso.</Alert>
            <Link
              to="/cursos"
              className="inline-flex rounded-lg bg-[#325827] px-4 py-2 text-sm font-semibold text-white hover:bg-[#325827]"
            >
              Explorar catálogo
            </Link>
          </div>
        )}

        {!loading && !error && hayFiltro && visibles.length === 0 && (
          <div className="mt-6">
            <Alert type="info">No tienes cursos en la categoría “{categoria}”.</Alert>
            <button
              type="button"
              onClick={() => setCategoria('')}
              className="cursor-pointer text-sm font-semibold text-[#325827] hover:underline"
            >
              Quitar filtro
            </button>
          </div>
        )}

        {!loading && !error && (
          <ul className="mt-6 space-y-4">
            {visibles.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <CursoPortada
                    titulo={item.curso?.titulo}
                    className="h-20 w-20 sm:h-24 sm:w-24"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-semibold text-slate-900">{item.curso?.titulo}</h2>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 capitalize">
                          {item.curso?.categoria}
                          {item.curso?.nivel ? ` · ${item.curso.nivel}` : ''}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          {item.leccionesCompletadas} de {item.totalLecciones} lecciones ·{' '}
                          {item.porcentajeAvance}%
                        </p>
                      </div>
                      <Link
                        to={`/cursos/${item.curso?.id}/aprender`}
                        className="rounded-lg bg-[#325827] px-4 py-2 text-sm font-semibold text-white hover:bg-[#325827]"
                      >
                        {getActionLabel(item)}
                      </Link>
                    </div>

                    <div className="mt-4">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#325827]"
                          style={{ width: `${item.porcentajeAvance}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
};

export default MisCursos;
