export default function RootLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg text-text">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-text-muted font-medium">Carregando CertificaFlow...</p>
      </div>
    </div>
  );
}
