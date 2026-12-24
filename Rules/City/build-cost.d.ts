import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { RatioDependencies } from '../../lib/computerRatio';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
export declare const getRules: (
  gameDifficultyRegistry?: GameDifficultyRegistry,
  clientRegistry?: ClientRegistry,
  dependencies?: RatioDependencies
) => BuildCostModifier[];
export default getRules;
