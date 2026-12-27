import computerRatio, { RatioDependencies } from '../../lib/computerRatio';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';

// v474.05 ranks the civilizations between turns, after the uprisings and disasters, so what's done in a turn counts
//  from the next. Ranked again here if a disaster has already had it asked for (`computerRatio`), by shrinking a computer
//  player's city, say. civ1-player starts the first player's turn after these rules (civ-clone/web-renderer#2374).
export const getRules = (dependencies: RatioDependencies = {}): Start[] => {
  const { rankLeader } = computerRatio(dependencies);

  return [
    new Start(
      'civ1-difficulty:turn/start/rank-leader',
      new Low(),
      new Effect((): void => {
        rankLeader();
      })
    ),
  ];
};

export default getRules;
