import { getInitials } from '../utils/initials';

// Imagen por defecto de un curso: bloque degradado con las iniciales del título.
// Se usa mientras el curso no tenga una portada propia.
const CursoPortada = ({ titulo = '', className = '' }) => (
  <div
    aria-hidden="true"
    className={`flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 via-indigo-500 to-violet-500 ${className}`}
  >
    <span className="text-xs font-bold tracking-widest text-white/90 uppercase">
      {getInitials(titulo)}
    </span>
  </div>
);

export default CursoPortada;
