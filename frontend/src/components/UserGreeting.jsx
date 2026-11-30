import { getInitials } from '../utils/initials';

// Saludo con avatar circular de iniciales, nombre y rol del usuario con sesión.
const UserGreeting = ({ user }) => (
  <section className="flex items-center gap-4 rounded-2xl border border-[#325827]/20 bg-white p-5 shadow-sm">
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#325827] text-lg font-bold text-white"
    >
      {getInitials(user?.nombre)}
    </div>
    <div className="min-w-0">
      <p className="truncate text-lg font-bold text-slate-900">Hola de nuevo, {user?.nombre}</p>
      <p className="truncate text-sm text-slate-500">rol · {user?.rol}</p>
    </div>
  </section>
);

export default UserGreeting;
