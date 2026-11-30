const VARIANTS = {
  primary:
    'bg-[#325827] text-white shadow-sm shadow-[#325827]/20 hover:bg-[#325827] focus-visible:outline-[#325827]',
  secondary:
    'bg-[#325827] text-white hover:bg-[#2d4e23] focus-visible:outline-[#325827]',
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
