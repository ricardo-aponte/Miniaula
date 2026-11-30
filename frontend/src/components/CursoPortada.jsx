import { getInitials } from '../utils/initials';

// Imagen por defecto de un curso: bloque degradado con las iniciales del título.
// Se usa mientras el curso no tenga una portada propia.
const CursoPortada = ({ titulo = '', className = '' }) => (
  <div
    aria-hidden="true"
    className={`flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#325827] via-[#325827] to-[#325827] ${className}`}
  >
    <span className="text-xs font-bold tracking-widest text-white/90 uppercase">
      {getInitials(titulo)}
    </span>
  </div>
);

export default CursoPortada;
