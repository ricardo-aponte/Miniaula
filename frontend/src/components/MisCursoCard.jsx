import { Link } from 'react-router';
import CursoPortada from './CursoPortada';
import { getActionLabel } from '../utils/cursoProgreso';

// Tarjeta compacta de un curso inscrito, pensada para la fila horizontal del catálogo.
const MisCursoCard = ({ item }) => {
  const curso = item.curso ?? {};
  const avance = item.porcentajeAvance ?? 0;

  return (
    <article className="flex h-full items-stretch gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <CursoPortada titulo={curso.titulo} className="w-24 self-stretch" />

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <p className="text-xs font-semibold tracking-wide text-indigo-700 uppercase">
          {curso.categoria}
        </p>

        <h3 className="line-clamp-2 text-base font-semibold text-slate-900">{curso.titulo}</h3>

        <p className="text-xs text-slate-500">
          {item.leccionesCompletadas} de {item.totalLecciones} lecciones
        </p>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-indigo-600"
            style={{ width: `${avance}%` }}
            aria-hidden="true"
          />
        </div>

        <div className="mt-auto flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-slate-700">{avance}%</span>
          <Link
            to={`/cursos/${curso.id}/aprender`}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            {getActionLabel(item)}
          </Link>
        </div>
      </div>
    </article>
  );
};

export default MisCursoCard;
