import Fenestration from "./Fenestration";
import Pill from "./Pill";
import { THIRSTY_THRESHOLD, relativeTime, formatWatering } from "@/lib/readings";

// Hero: average soil moisture across active sensors, on an Ink block with the
// signature Sap fenestration band flush at the bottom.
export default function AverageMoisture({
  average,
  updatedAt,
  daysUntilWater,
}: {
  average: number | null;
  updatedAt: string;
  daysUntilWater: number | null;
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

        {average !== null && (
          <div className="mt-5 flex items-baseline gap-2 border-t border-paper/15 pt-4">
            <span className="eyebrow text-sap">Water in</span>
            <span className="font-display text-xl font-extrabold text-paper">
              {formatWatering(daysUntilWater)}
            </span>
          </div>
        )}
      </div>

      <Fenestration color="var(--sap)" height={120} />
    </div>
  );
}
