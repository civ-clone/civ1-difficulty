import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import { Year } from '@civ-clone/core-game-year/Year';
import Player from '@civ-clone/core-player/Player';
export interface RatioDependencies {
  clientRegistry?: ClientRegistry;
  gameDifficultyRegistry?: GameDifficultyRegistry;
  playerRegistry?: PlayerRegistry;
  ruleRegistry?: RuleRegistry;
  turn?: Turn;
  year?: Year;
}
export interface Ratios {
  /** Whether a human's lead makes the computer players' costs less now: from AD, above Warlord, while one leads. */
  humanLeads(): boolean;
  /** Whether that lead is looked at now, whoever has it: from AD, above Warlord. */
  leadCounts(): boolean;
  /** Ranks the civilizations for this turn, in place of any ranking it already has, if the lead is looked at now. */
  rankLeader(): void;
  /** What `player`'s costs are measured against now, in tenths (`productionRatio`). */
  ratio(player: Player): number;
}
/**
 * What a player's costs are measured against, as the game stands when it's asked (v474.05 `CityWorker.cs`,
 * `difficultyProductionRatio`): `productionRatio` for the level, less 2 for the computer players once it's AD, above
 * Warlord, while a human has the highest `Rank` (`Ranking == 7`, `GameEngine.cs` `F0_1238_0da1_RankPlayers`: a tie goes
 * to the player listed first, and the barbarians aren't ranked).
 */
export declare const computerRatio: ({
  clientRegistry,
  gameDifficultyRegistry,
  playerRegistry,
  ruleRegistry,
  turn,
  year,
}?: RatioDependencies) => Ratios;
export default computerRatio;
