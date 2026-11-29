const ESTADO_CONFIG = {
  borrador: {
    label: 'Borrador',
    classes: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  publicado: {
    label: 'Publicado',
    classes: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  archivado: {
    label: 'Archivado',
    classes: 'border-slate-300 bg-slate-100 text-slate-700',
  },
};

const CursoEstadoBadge = ({ estado }) => {
  const config = ESTADO_CONFIG[estado] ?? {
    label: estado ?? 'Desconocido',
    classes: 'border-slate-200 bg-slate-100 text-slate-700',
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold ${config.classes}`}
    >
      {config.label}
    </span>
  );
};

export default CursoEstadoBadge;
