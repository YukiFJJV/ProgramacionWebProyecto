export function LoginBrandPanel() {
  return (
    <section className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-on-primary lg:flex">
      <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10" />
      <div className="absolute -right-8 -top-4 h-48 w-48 rounded-full border border-white/10" />
      <div className="absolute -bottom-36 -left-20 h-96 w-96 rounded-full bg-primary-container/50" />

      <div className="relative flex items-center gap-3">
        <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
          spa
        </span>
        <span className="text-lg font-semibold tracking-tight">PsyLink</span>
      </div>

      <div className="relative max-w-md pb-6">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-on-primary-container">
          Bienestar, con propósito
        </p>
        <h1 className="font-editorial text-5xl leading-[1.08] tracking-tight xl:text-6xl">
          Un espacio seguro para sentirte mejor.
        </h1>
        <p className="mt-6 max-w-sm text-sm leading-7 text-on-primary-container">
          Conecta con el acompañamiento que necesitas, con la calma y la
          privacidad que mereces.
        </p>
      </div>

      <div className="relative flex items-center gap-2 text-xs text-on-primary-container">
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          lock
        </span>
        Tu bienestar y privacidad son importantes.
      </div>
    </section>
  );
}
