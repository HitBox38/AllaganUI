import {
  JobGauge,
  JobGaugeBar,
  JobGaugeBlackMage,
  JobGaugeSamurai,
  JobGaugeStacks,
  JobGaugeWhiteMage,
} from "@/registry/allagan/ui/job-gauge"

export default function JobGaugeDemo() {
  return (
    <div className="flex flex-col items-start gap-12">
      <div className="flex items-center gap-[7.5rem]">
        <JobGaugeWhiteMage lilies={2} bloodLily={3} timer={63} />
        <JobGauge aria-label="Healing Gauge (Simple Mode)" className="-mt-6">
          <JobGaugeStacks
            shape="diamond"
            tone="blue"
            value={2}
            max={3}
            aria-label="Lilies"
          />
          <JobGaugeBar tone="blue" value={63} aria-label="Lily timer" />
          <JobGaugeStacks
            shape="chevron"
            tone="pink"
            value={3}
            max={3}
            aria-label="Blood Lily"
          />
        </JobGauge>
      </div>
      <JobGaugeSamurai kenki={0} meditation={0} />
      {/* grok-job-gauge-machinist-02: a level 100 Black Mage at rest, every
          stack empty. */}
      <JobGaugeBlackMage />
    </div>
  )
}
