import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';

const MIN_CHARS = 2;
const MAX_RESULTADOS = 6;

const normalize = (value) => String(value ?? '').toLowerCase();

// Buscador de los cursos inscritos: muestra resultados flotantes desde 2 caracteres.
const CourseSearch = ({ items = [], placeholder = 'Buscar en mis cursos' }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const term = query.trim();
  const isReady = term.length >= MIN_CHARS;

  const resultados = useMemo(() => {
    if (!isReady) {
      return [];
    }

    const needle = normalize(term);

    return items
      .filter((item) => {
        const curso = item.curso ?? {};

        return [curso.titulo, curso.categoria, curso.nivel].some((field) =>
          normalize(field).includes(needle)
        );
      })
      .slice(0, MAX_RESULTADOS);
  }, [items, term, isReady]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const showPanel = open && isReady;

  return (
    <div ref={containerRef} className="relative w-full sm:w-72">
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        aria-label={placeholder}
        role="combobox"
        aria-expanded={showPanel}
        aria-controls="resultados-busqueda-cursos"
        aria-autocomplete="list"
        className="w-full rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />

      {showPanel && (
        <ul
          id="resultados-busqueda-cursos"
          role="listbox"
          aria-label="Resultados de la búsqueda"
          className="absolute top-full right-0 z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {resultados.length === 0 && (
            <li className="px-4 py-3 text-sm text-slate-500">
              Sin resultados para “{term}”.
            </li>
          )}

          {resultados.map((item) => {
            const curso = item.curso ?? {};

            return (
              <li key={item.id}>
                <Link
                  to={`/cursos/${curso.id}/aprender`}
                  role="option"
                  aria-selected="false"
                  onClick={() => {
                    setOpen(false);
                    setQuery('');
                  }}
                  className="block px-4 py-2 hover:bg-slate-50"
                >
                  <span className="block truncate text-sm font-semibold text-slate-900">
                    {curso.titulo}
                  </span>
                  <span className="block text-xs text-slate-500 capitalize">
                    {curso.categoria}
                    {curso.nivel ? ` · ${curso.nivel}` : ''}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default CourseSearch;
