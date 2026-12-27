import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { LEAD_ABOVE, levelOf, productionRatio } from '../level';
import {
  PlayerRegistry,
  instance as playerRegistryInstance,
} from '@civ-clone/core-player/PlayerRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  Turn,
  instance as turnInstance,
} from '@civ-clone/core-turn-based-game/Turn';
import { Year, instance as yearInstance } from '@civ-clone/core-game-year/Year';
import Player from '@civ-clone/core-player/Player';
import Rank from '@civ-clone/core-power/Rules/Rank';
import { rankedLeadsOf } from './RankedLead';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../isHuman';
import { rankings } from '@civ-clone/core-power/lib/rank';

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

const isAD = (year: Year): boolean => {
  try {
    return year.value() >= 0;
  } catch (e) {
    // A game with no `YearRule` has no year: count it as BC, as civ1-science does.
    return false;
  }
};

/**
 * What a player's costs are measured against, as the game stands when it's asked (v474.05 `CityWorker.cs`,
 * `difficultyProductionRatio`): `productionRatio` for the level, less 2 for the computer players once it's AD, above
 * Warlord, while a human has the highest `Rank` (`Ranking == 7`, `GameEngine.cs` `F0_1238_0da1_RankPlayers`: a tie goes
 * to the player listed first, and the barbarians aren't ranked).
 */
export const computerRatio = ({
  clientRegistry = clientRegistryInstance,
  gameDifficultyRegistry = gameDifficultyRegistryInstance,
  playerRegistry = playerRegistryInstance,
  ruleRegistry = ruleRegistryInstance,
  turn = turnInstance,
  year = yearInstance,
}: RatioDependencies = {}): Ratios => {
  const leadCounts = (): boolean =>
      levelOf(gameDifficultyRegistry) > LEAD_ABOVE && isAD(year),
    rank = (): boolean => {
      const [leader] = rankings(
          playerRegistry.filter(
            (player: Player): boolean => !isBarbarian(player)
          ),
          ruleRegistry
        ),
        // With no `Rank` rules, no one leads: everyone would tie.
        leads =
          leader !== undefined &&
          ruleRegistry.get(Rank).length > 0 &&
          isHuman(leader, clientRegistry);

      rankedLeadsOf(playerRegistry).rank(turn.value(), leads);

      return leads;
    },
    humanLeads = (): boolean => {
      // v474.05 ranks the civilizations once a turn: build costs, the food box and whatever else reads the ratio agree
      //  all turn, whichever asks first, and in a game saved part way through it (`RankedLead`).
      if (!leadCounts()) {
        return false;
      }

      return rankedLeadsOf(playerRegistry).on(turn.value()) ?? rank();
    };

  return {
    humanLeads,
    leadCounts,
    rankLeader: (): void => {
      if (leadCounts()) {
        rank();
      }
    },
    ratio: (player: Player): number => {
      const human = isHuman(player, clientRegistry);

      return productionRatio(
        levelOf(gameDifficultyRegistry),
        human,
        !human && humanLeads()
      );
    },
  };
};

export default computerRatio;
