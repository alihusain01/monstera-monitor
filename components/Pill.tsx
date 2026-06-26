// Canopy status pill — radius 99px, JetBrains Mono 11px, tracked, uppercase.
// Variants per design/README.md §06: Healthy (Sap/Ink), Thirsty (Ink/Sap),
// Offline (Berry/Paper).
type Variant = "healthy" | "thirsty" | "offline";

const STYLES: Record<Variant, string> = {
  healthy: "bg-sap text-ink",
  thirsty: "bg-ink text-sap",
  offline: "bg-berry text-paper",
};

export default function Pill({
  variant,
  children,
}: {
  variant: Variant;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-pill px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.1em] ${STYLES[variant]}`}
    >
      {children}
    </span>
  );
}
