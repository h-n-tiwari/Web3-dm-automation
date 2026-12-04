export default function StatusIndicator({
  isActive,
  activeLabel = "Active",
  inactiveLabel = "Inactive",
}: {
  isActive: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium ${
        isActive
          ? "bg-green-500/10 text-green-500"
          : "bg-red-500/10 text-red-500"
      }`}
    >
      <span
        aria-hidden="true"
        className="relative flex size-2.5 shrink-0"
      >
        {/* Animated Outer Dot */}
        <span
          className={`absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:animate-none ${
            isActive ? "bg-green-400" : "bg-red-400"
          }`}
        />

        {/* Static Inner Dot */}
        <span
          className={`relative inline-flex size-2.5 rounded-full ${
            isActive ? "bg-green-500" : "bg-red-500"
          }`}
        />
      </span>

      {isActive ? activeLabel : inactiveLabel}
    </span>
  );
}