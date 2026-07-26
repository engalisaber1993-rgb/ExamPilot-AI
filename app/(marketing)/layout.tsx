/** Public marketing pages — no authenticated app shell. */
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-full overflow-x-hidden bg-background">
      {children}
    </div>
  );
}
