type SetupNoticeProps = {
  description: string;
  title: string;
};

export function SetupNotice({ description, title }: SetupNoticeProps) {
  return (
    <section className="surface flex min-h-[50vh] items-center justify-center rounded-3xl px-6 py-12">
      <div className="max-w-2xl text-center">
        <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold tracking-[0.24em] text-amber-200 uppercase">
          Configuración pendiente
        </span>
        <h1 className="mt-4 text-3xl font-semibold text-white">{title}</h1>
        <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}
