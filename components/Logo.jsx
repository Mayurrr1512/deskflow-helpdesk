export default function Logo({ className = '' }) {
  return (
    <span className={`font-display text-2xl tracking-wide uppercase ${className}`}>
      Desk<span className="text-soft">Flow</span>
    </span>
  );
}
