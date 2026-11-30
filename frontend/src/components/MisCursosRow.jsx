import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import MisCursoCard from './MisCursoCard';

const ARROW_BASE =
  'absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition hover:bg-slate-50';

const Chevron = ({ side }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-4 w-4"
  >
    <path d={side === 'left' ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6'} />
  </svg>
);

// Fila horizontal de los cursos en los que el estudiante ya está inscrito.
// Muestra tres tarjetas a la vez y desplaza el resto con flechas en los extremos.
const MisCursosRow = ({ items = [], loading = false }) => {
  const total = items.length;
  const scrollerRef = useRef(null);
  const [arrows, setArrows] = useState({ left: false, right: false });

  const updateArrows = useCallback(() => {
    const scroller = scrollerRef.current;

    if (!scroller) {
      return;
    }

    setArrows({
      left: scroller.scrollLeft > 4,
      right: scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;

    if (!scroller) {
      return undefined;
    }

    updateArrows();
    scroller.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);

    return () => {
      scroller.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
  }, [updateArrows, total, loading]);

  const scrollByPage = (direction) => {
    const scroller = scrollerRef.current;

    if (!scroller) {
      return;
    }

    scroller.scrollBy({ left: direction * scroller.clientWidth, behavior: 'smooth' });
  };

  return (
    <section className="mt-8" aria-labelledby="mis-cursos-titulo">
      <div className="flex items-center justify-between gap-3">
        <h2 id="mis-cursos-titulo" className="text-xl font-bold text-slate-900">
          Mis cursos
        </h2>
        <Link to="/mis-cursos" className="text-sm font-semibold text-indigo-700 hover:underline">
          Ver todos
        </Link>
      </div>

      {loading && <p className="mt-3 text-sm text-slate-500">Cargando tus cursos…</p>}

      {!loading && total === 0 && (
        <p className="mt-3 text-sm text-slate-600">
          Todavía no estás inscrito en ningún curso. Explora los disponibles abajo.
        </p>
      )}

      {!loading && total > 0 && (
        <div className="relative mt-3">
          {arrows.left && (
            <button
              type="button"
              onClick={() => scrollByPage(-1)}
              aria-label="Ver cursos anteriores"
              className={`${ARROW_BASE} left-1`}
            >
              <Chevron side="left" />
            </button>
          )}

          {arrows.right && (
            <button
              type="button"
              onClick={() => scrollByPage(1)}
              aria-label="Ver más cursos"
              className={`${ARROW_BASE} right-1`}
            >
              <Chevron side="right" />
            </button>
          )}

          <ul
            ref={scrollerRef}
            className="flex snap-x gap-4 overflow-x-auto pb-3"
            aria-label="Cursos en los que estás inscrito"
          >
            {items.map((item) => (
              <li
                key={item.id}
                className="w-full shrink-0 snap-start sm:w-[calc((100%_-_1rem)/2)] lg:w-[calc((100%_-_2rem)/3)]"
              >
                <MisCursoCard item={item} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default MisCursosRow;
