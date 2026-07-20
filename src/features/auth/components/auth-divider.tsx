export function AuthDivider({
  label = "or continue with email",
}: {
  label?: string;
}) {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center">
        <div className="w-full border-t border-[#0a1a2f]/8" />
      </div>
      <div className="relative flex justify-center text-xs">
        <span className="bg-white/80 px-3 font-medium tracking-wide text-[#8a97a8] uppercase">
          {label}
        </span>
      </div>
    </div>
  );
}
