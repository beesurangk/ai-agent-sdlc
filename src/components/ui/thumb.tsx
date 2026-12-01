export function Thumb({
  emoji,
  className = "",
}: {
  emoji: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center rounded-lg bg-surface ${className}`}
    >
      <span className="text-4xl select-none" aria-hidden>
        {emoji}
      </span>
    </div>
  );
}
