export function ArrowButtons() {
  return (
    <div className="flex items-center gap-1.5">
      {["‹", "›"].map((glyph, i) => (
        <button
          key={glyph}
          type="button"
          aria-label={i === 0 ? "Previous" : "Next"}
          className={`flex h-7 w-7 items-center justify-center rounded-full border border-line text-sm transition-colors ${
            i === 1
              ? "bg-brand border-brand text-white hover:bg-brand-dark"
              : "text-muted hover:border-brand hover:text-brand"
          }`}
        >
          {glyph}
        </button>
      ))}
    </div>
  );
}
