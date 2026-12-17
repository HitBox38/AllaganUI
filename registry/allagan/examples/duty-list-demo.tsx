import {
  DutyList,
  DutyListObjective,
  DutyListQuest,
  DutyListTitle,
} from "@/registry/allagan/ui/duty-list"

/*
 * The list is one HUD element, so both scenes share its width. 28.375rem
 * keeps every Gridania step on one line and wraps "Confront the Ultima Weapon
 * in the Minstrel's Ballad:" before "Ultima's Bane.", where
 * grok-hud-overview-crystarium-08 wraps it.
 */
export default function DutyListDemo() {
  return (
    <div className="flex flex-col items-end gap-12">
      <DutyList className="w-[28.375rem]">
        <DutyListQuest>
          <DutyListTitle kind="side">Preserving the Past</DutyListTitle>
          <DutyListObjective>Speak with Louhelic.</DutyListObjective>
        </DutyListQuest>
        <DutyListQuest>
          <DutyListTitle kind="report">
            A Good Adventurer Is Hard to Find
          </DutyListTitle>
          <DutyListObjective>Speak with Chansteloup.</DutyListObjective>
        </DutyListQuest>
        <DutyListQuest>
          <DutyListTitle kind="msq">Close to Home</DutyListTitle>
          <DutyListObjective complete>
            Attune yourself to the aetheryte found inside the city.
          </DutyListObjective>
          <DutyListObjective>
            Visit the Conjurers&apos; Guild.
          </DutyListObjective>
          <DutyListObjective>
            Listen to Parsemontret&apos;s explanation of the markets.
          </DutyListObjective>
        </DutyListQuest>
      </DutyList>
      {/* The Crystarium HUD: gold quest names (grok-hud-overview-crystarium-08). */}
      <DutyList aria-label="Duty List (Crystarium)" className="w-[28.375rem]">
        <DutyListQuest>
          <DutyListTitle kind="msq" tone="gold">
            The Crystarium&apos;s Resolve
          </DutyListTitle>
          <DutyListObjective>Speak with Katliss.</DutyListObjective>
        </DutyListQuest>
        <DutyListQuest>
          <DutyListTitle kind="feature" tone="gold">
            Gilding the Bilious (Immortal Flames)
          </DutyListTitle>
          <DutyListObjective>
            Speak with Willielmus at the Aurum Vale.
          </DutyListObjective>
        </DutyListQuest>
        <DutyListQuest>
          <DutyListTitle kind="feature" tone="gold">
            King of the Hull
          </DutyListTitle>
          <DutyListObjective>
            Speak with Denston at the Moraby Drydocks.
          </DutyListObjective>
        </DutyListQuest>
        <DutyListQuest>
          <DutyListTitle kind="feature" tone="gold">
            The Ultimate Ballad
          </DutyListTitle>
          <DutyListObjective>
            Confront the Ultima Weapon in the Minstrel&apos;s Ballad:
            Ultima&apos;s Bane.
          </DutyListObjective>
        </DutyListQuest>
        <DutyListQuest>
          <DutyListTitle kind="feature" tone="gold">
            Judgment Bolts and Lightning
          </DutyListTitle>
          <DutyListObjective>
            Confront Ramuh at the Striking Tree (Extreme).
          </DutyListObjective>
        </DutyListQuest>
      </DutyList>
    </div>
  )
}
