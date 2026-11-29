const VARIANTS = {
  primary:
    'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 focus-visible:outline-indigo-600',
  secondary: 'bg-slate-200 text-slate-800 hover:bg-slate-300 focus-visible:outline-slate-500',
};

const Button = ({ variant = 'primary', className = '', type = 'button', children, ...props }) => (
  <button
    type={type}
    className={`w-full cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 ${
      VARIANTS[variant] ?? VARIANTS.primary
    } ${className}`}
    {...props}
  >
    {children}
  </button>
);

export default Button;
