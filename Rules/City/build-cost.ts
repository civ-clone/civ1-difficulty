import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import {
  GameDifficultyRegistry,
  instance as gameDifficultyRegistryInstance,
} from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import computerRatio, { RatioDependencies } from '../../lib/computerRatio';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import isHuman from '../../isHuman';

export const getRules = (
  gameDifficultyRegistry: GameDifficultyRegistry = gameDifficultyRegistryInstance,
  clientRegistry: ClientRegistry = clientRegistryInstance,
  dependencies: RatioDependencies = {}
): BuildCostModifier[] => {
  const { ratio } = computerRatio({
    ...dependencies,
    clientRegistry,
    gameDifficultyRegistry,
  });

  return [
    new BuildCostModifier(
      'civ1-difficulty:city/build-cost/computer',
      new Criterion(
        (buildItem: BuildItem, city: City | null): boolean =>
          city !== null && !isHuman(city.player(), clientRegistry)
      ),
      new Effect(
        (buildItem: BuildItem, city: City | null, cost: number): number =>
          Math.round((cost * ratio(city!.player())) / 10)
      )
    ),
  ];
};

export default getRules;
