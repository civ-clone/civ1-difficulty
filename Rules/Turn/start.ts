import computerRatio, { RatioDependencies } from '../../lib/computerRatio';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';

// v474.05 ranks the civilizations between turns, after the uprisings and disasters, so what's done in a turn counts
//  from the next. The leader is ranked the first time it's asked for in a turn (`computerRatio`), so it's asked here,
//  before anyone moves.
export const getRules = (dependencies: RatioDependencies = {}): Start[] => {
  const { humanLeads } = computerRatio(dependencies);

  return [
    new Start(
      'civ1-difficulty:turn/start/rank-leader',
      new Low(),
      new Effect((): void => {
        humanLeads();
      })
    ),
  ];
};

export default getRules;
