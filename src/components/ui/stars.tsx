export function Stars({ value = 5 }: { value?: number }) {
  return (
    <span className="text-[11px] leading-none tracking-tight text-brand">
      {"★★★★★".slice(0, value)}
      <span className="text-line">{"★★★★★".slice(value)}</span>
    </span>
  );
}
