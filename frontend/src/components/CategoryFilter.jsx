import { useEffect, useRef, useState } from 'react';

const Chevron = ({ open }) => (
  <svg
    className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

// Botón con panel flotante para elegir una categoría (la primera opción quita el filtro).
const CategoryFilter = ({ categorias = [], value = '', onChange, label = 'Categorías' }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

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

  const opciones = ['', ...categorias];

  const handleSelect = (categoria) => {
    onChange(categoria);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
      >
        {value || label}
        <Chevron open={open} />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Categorías de mis cursos"
          className="absolute top-full left-0 z-20 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {opciones.map((opcion) => (
            <button
              key={opcion || 'todas'}
              type="button"
              role="option"
              aria-selected={opcion === value}
              onClick={() => handleSelect(opcion)}
              className={`block w-full cursor-pointer px-4 py-2 text-left text-sm hover:bg-slate-50 ${
                opcion === value ? 'font-semibold text-indigo-700' : 'text-slate-700'
              }`}
            >
              {opcion || 'Todas las categorías'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryFilter;
