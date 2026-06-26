import Fenestration from "./Fenestration";
import Pill from "./Pill";
import { THIRSTY_THRESHOLD, relativeTime } from "@/lib/readings";

// Hero: average soil moisture across active sensors, on an Ink block with the
// signature Sap fenestration band flush at the bottom.
export default function AverageMoisture({
  average,
  updatedAt,
}: {
  average: number | null;
  updatedAt: string;
}) {
  const thirsty = average !== null && average < THIRSTY_THRESHOLD;
  return (
    <div className="overflow-hidden rounded-canopy-lg bg-ink">
      <div className="px-8 pt-9 pb-8">
        <div className="flex items-center justify-between">
          <span className="eyebrow text-sap">Average soil moisture</span>
          {average !== null &&
            (thirsty ? (
              <Pill variant="thirsty">Thirsty</Pill>
            ) : (
              <Pill variant="healthy">Healthy</Pill>
            ))}
        </div>

        <div className="mt-4 flex items-end gap-2 text-paper">
          <span className="font-display text-[120px] font-black leading-[0.86] tracking-[-0.035em]">
            {average !== null ? average : "—"}
          </span>
          <span className="mb-4 font-display text-5xl font-black text-sap">
            %
          </span>
        </div>

        <p className="mt-3 font-mono text-[11px] text-paper/60">
          {average !== null
            ? `Across active sensors · updated ${relativeTime(updatedAt)}`
            : "All sensors offline — no reading"}
        </p>
      </div>

      <Fenestration color="var(--sap)" height={120} />
    </div>
  );
}
