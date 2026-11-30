import { useNavigate } from 'react-router';

// Botón consistente para volver a la pantalla anterior.
// Si se entró directo por URL (sin historial previo), usa la ruta `fallback`.
const BackButton = ({ fallback = '/', label = 'Volver', className = '' }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-[#325827] transition hover:bg-[#325827]/10 hover:text-[#26431d] ${className}`}
    >
      <span aria-hidden="true">&larr;</span>
      <span>{label}</span>
    </button>
  );
};

export default BackButton;
