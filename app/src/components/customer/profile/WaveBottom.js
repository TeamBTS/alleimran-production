// Header ke neeche layered wave (3 layer, neeche ki taraf round).
// Parent ko `relative` hona chahiye; rang `className` ke text-* se aata hai (default burgundy).
// Parent par `mb-12` (ya mb-16 lg par) do taake wave content ke upar na aaye.
export default function WaveBottom({ className = "text-burgundy" }) {
  return (
    <svg
      viewBox="0 0 400 80"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-full h-12 w-full lg:h-16 ${className}`}
    >
      {/* sab se peechay wali (halki) layer */}
      <path d="M0 0H400V30Q210 78 0 40Z" className="fill-current opacity-20" />
      {/* beech wali layer */}
      <path d="M0 0H400V22Q230 64 0 30Z" className="fill-current opacity-45" />
      {/* aagay wali layer (header ke rang ki) */}
      <path d="M0 0H400V14Q200 46 0 18Z" className="fill-current" />
    </svg>
  );
}