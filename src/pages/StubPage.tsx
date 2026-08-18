interface StubPageProps {
  title: string;
  description: string;
  icon: string;
}

export default function StubPage({ title, description, icon }: StubPageProps) {
  return (
    <div className="flex-1 flex items-center justify-center bg-bg-base">
      <div className="text-center">
        <div className="text-4xl mb-4 opacity-30">{icon}</div>
        <h2 className="text-[20px] font-semibold text-text-1 mb-2">{title}</h2>
        <p className="text-[13px] text-text-3 max-w-xs">{description}</p>
        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-bg-primary border border-border text-[12px] text-text-2">
          <span className="w-1.5 h-1.5 rounded-full bg-blue animate-pulse" />
          In development
        </div>
      </div>
    </div>
  );
}
