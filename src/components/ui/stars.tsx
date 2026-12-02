export function Stars({ value = 5 }: { value?: number }) {
  return (
    // The glyphs are an image of a number. Without a name a screen reader reads
    // ten star characters and no rating, and the unfilled half is carried by
    // colour alone.
    <span
      role="img"
      aria-label={`Rated ${value} out of 5`}
      className="text-[11px] leading-none tracking-tight text-brand"
    >
      <span aria-hidden>
        {"★★★★★".slice(0, value)}
        <span className="text-line">{"★★★★★".slice(value)}</span>
      </span>
    </span>
  );
}
