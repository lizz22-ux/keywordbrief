interface SummaryCardProps {
  summary: string;
}

export function SummaryCard({ summary }: SummaryCardProps) {
  return (
    <div className="bg-card rounded-lg border border-border p-6 shadow-sm h-[200px] overflow-y-auto">
      <h3 className="mb-4 text-primary">주제 통합 요약</h3>
      <p className="leading-relaxed text-foreground whitespace-pre-line">
        {summary}
      </p>
    </div>
  );
}
