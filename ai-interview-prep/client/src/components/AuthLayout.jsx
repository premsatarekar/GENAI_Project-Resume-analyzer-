function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-8 xs:px-6 sm:px-8">
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6 sm:p-8">
        <h1 className="text-xl font-semibold xs:text-2xl sm:text-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm text-slate-600 sm:text-base">{subtitle}</p>
        )}

        <div className="mt-6">{children}</div>

        {footer && (
          <div className="mt-6 text-center text-sm text-slate-600">
            {footer}
          </div>
        )}
      </section>
    </main>
  );
}

export default AuthLayout;
