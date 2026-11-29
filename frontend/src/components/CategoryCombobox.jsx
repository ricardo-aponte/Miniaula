import { useEffect, useRef, useState } from 'react';

const CategoryCombobox = ({
  id,
  label,
  placeholder,
  options = [],
  value = '',
  error,
  onSelect,
  inputProps,
}) => {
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

  const normalized = String(value).trim().toLowerCase();
  const isExactMatch = options.some((opt) => opt.toLowerCase() === normalized);
  const filtered =
    !normalized || isExactMatch
      ? options
      : options.filter((opt) => opt.toLowerCase().includes(normalized));

  const handleChoose = (option) => {
    onSelect(option);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative mb-4">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-expanded={open}
          aria-autocomplete="list"
          onFocus={() => setOpen(true)}
          className={`w-full rounded-xl border bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 transition placeholder:text-slate-400 focus:ring-4 focus:outline-none ${
            error
              ? 'border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-500/15'
              : 'border-slate-300 hover:border-slate-400 focus:border-indigo-500 focus:ring-indigo-500/15'
          }`}
          {...inputProps}
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setOpen((current) => !current)}
          aria-label="Mostrar categorías sugeridas"
          className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-500 hover:text-slate-800"
        >
          <svg
            className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {open && filtered.length > 0 && (
        <ul
          role="listbox"
          className="absolute z-20 mt-1.5 max-h-52 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg"
        >
          {filtered.map((option) => {
            const active = option.toLowerCase() === normalized;
            return (
              <li key={option} role="option" aria-selected={active}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleChoose(option)}
                  className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-sm transition ${
                    active
                      ? 'bg-indigo-50 font-semibold text-indigo-700'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span>{option}</span>
                  {active && <span className="text-xs text-indigo-600">&#10003;</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
};

export default CategoryCombobox;
