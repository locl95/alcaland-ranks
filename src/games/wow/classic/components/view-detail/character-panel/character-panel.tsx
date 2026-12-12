import { EquipmentSheet } from '@/games/wow/components/character-panel/equipment-sheet.tsx';
import { LadderEntry } from '@/games/wow/classic/model/ladder.ts';
import { CharacterStats } from './character-stats.tsx';
import { PanelCard } from './panel-card.tsx';
import { TalentCalc } from './talent-calc.tsx';
import './character-panel.css';

interface CharacterPanelProps {
  id: string;
  entry: LadderEntry;
}

/** What opens under a ladder row: the character's gear, talents and stats. */
export function CharacterPanel({ id, entry }: Readonly<CharacterPanelProps>) {
  const { character, ilvlGain } = entry;

  return (
    <div id={id} className="classic-panel">
      <PanelCard
        title="Gear"
        aside={
          <span className="classic-panel-ilvl">
            Item Level {character.equippedItemLevel}
            {ilvlGain > 0 && (
              <span className="classic-gain" title="Item levels gained since the last snapshot">
                {' '}
                +{ilvlGain}
              </span>
            )}
          </span>
        }
      >
        <EquipmentSheet
          name={character.name}
          gender={character.gender}
          items={character.items}
          appearance={character.appearance}
          env="classic"
        />
      </PanelCard>
      <PanelCard title="Stats" className="classic-panel-stats">
        <CharacterStats character={character} />
      </PanelCard>
      <PanelCard title="Talents">
        <TalentCalc character={character} />
      </PanelCard>
    </div>
  );
}
