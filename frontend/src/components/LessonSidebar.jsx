import { useState } from 'react';
import { Link } from 'react-router';

function getLessonStatus(item, activeLessonId) {
  if (!item.desbloqueada) {
    return {
      label: 'Bloqueada',
      badge: 'bg-slate-100 text-slate-500',
    };
  }

  if (Number(item.id) === Number(activeLessonId)) {
    return {
      label: 'Actual',
      badge: 'bg-indigo-100 text-indigo-700',
    };
  }

  if (item.completada) {
    return {
      label: 'Hecha',
      badge: 'bg-emerald-100 text-emerald-700',
    };
  }

  return {
    label: 'Disponible',
    badge: 'bg-slate-100 text-slate-700',
  };
}

const LessonSidebar = ({
  cursoId,
  cursoTitulo,
  lecciones,
  activeLessonId,
  completadasCount,
  porcentajeAvance,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <aside className="w-full lg:w-80 lg:shrink-0">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-20">
        <div className="border-b border-slate-100 p-4">
          <h2 className="text-base font-bold text-slate-900">{cursoTitulo}</h2>
          <p className="mt-1 text-xs font-medium text-slate-600">
            {completadasCount} de {lecciones.length} lecciones · {porcentajeAvance}%
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${porcentajeAvance}%` }}
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            className="mt-3 flex w-full cursor-pointer items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <span>{mobileOpen ? 'Ocultar temario' : 'Ver temario del curso'}</span>
            <span>{mobileOpen ? '▲' : '▼'}</span>
          </button>
        </div>

        <nav
          aria-label="Temario del curso"
          className={`${mobileOpen ? 'block' : 'hidden'} divide-y divide-slate-100 lg:block`}
        >
          {lecciones.map((item) => {
            const isActive = Number(item.id) === Number(activeLessonId);
            const status = getLessonStatus(item, activeLessonId);

            if (!item.desbloqueada) {
              return (
                <div
                  key={item.id}
                  aria-disabled="true"
                  className="flex cursor-not-allowed items-center justify-between gap-2 bg-slate-50/70 px-4 py-3 text-slate-400 select-none"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {item.orden}. {item.titulo}
                    </p>
                    <p className="text-xs">
                      {item.tipo === 'cuestionario' ? 'Cuestionario' : 'Contenido'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.badge}`}
                  >
                    {status.label}
                  </span>
                </div>
              );
            }

            return (
              <Link
                key={item.id}
                to={`/cursos/${cursoId}/lecciones/${item.id}`}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'step' : undefined}
                className={`flex items-center justify-between gap-2 px-4 py-3 transition ${
                  isActive ? 'border-l-4 border-indigo-600 bg-indigo-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0">
                  <p
                    className={`truncate text-sm font-medium ${
                      isActive ? 'font-semibold text-indigo-900' : 'text-slate-800'
                    }`}
                  >
                    {item.orden}. {item.titulo}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.tipo === 'cuestionario' ? 'Cuestionario' : 'Contenido'}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.badge}`}
                >
                  {status.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default LessonSidebar;
