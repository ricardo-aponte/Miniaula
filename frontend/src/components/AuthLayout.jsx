import SiteNavbar from './SiteNavbar';
import { AUTH_MENU_ITEMS } from '../config/navigation';

const AuthLayout = ({ title, subtitle, badge, footer, children }) => (
  <div className="min-h-screen bg-[#16171d] bg-[radial-gradient(ellipse_at_top,_rgba(79,70,229,0.16),_transparent_60%)]">
    <SiteNavbar items={AUTH_MENU_ITEMS} />
    <main className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full rounded-2xl border border-slate-700/40 bg-white p-6 shadow-2xl shadow-black/50 sm:p-8">
        <div className="mb-6">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#325827]/30 bg-[#325827]/10 px-3 py-1 text-xs font-semibold text-[#325827]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#325827]" aria-hidden="true" />
            {badge}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>
        </div>

        {children}

        {footer && (
          <div className="mt-6 border-t border-slate-200 pt-5 text-center text-sm text-slate-600">
            {footer}
          </div>
        )}
      </div>
    </main>
  </div>
);

export default AuthLayout;
