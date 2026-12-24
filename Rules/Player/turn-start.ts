import {
  CityBuildRegistry,
  instance as cityBuildRegistryInstance,
} from '@civ-clone/core-city-build/CityBuildRegistry';
import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  ClientRegistry,
  instance as clientRegistryInstance,
} from '@civ-clone/core-client/ClientRegistry';
import { instance as ruleRegistryInstance } from '@civ-clone/core-rule/RuleRegistry';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import computerRatio, { RatioDependencies } from '../../lib/computerRatio';
import isHuman from '../../isHuman';

// A city keeps the cost of what it's building, and of its next citizen, from when each was started. v474.05 works both
//  out each turn, so a computer player's are worked out again as its turn starts, as the lead can change them. The food box
//  is even while the lead doesn't count, for a city that came to it from a person (a civil war), or a game saved before the
//  box followed the difficulty. What it's building isn't then, as asking what it costs takes ids for nothing.
//
// Ahead of `High`, which is when the cities' yields are processed and what they pay for is completed.
export const getRules = (
  cityRegistry: CityRegistry = cityRegistryInstance,
  cityBuildRegistry: CityBuildRegistry = cityBuildRegistryInstance,
  cityGrowthRegistry: CityGrowthRegistry = cityGrowthRegistryInstance,
  dependencies: RatioDependencies = {}
): TurnStart[] => {
  const {
      clientRegistry = clientRegistryInstance,
      ruleRegistry = ruleRegistryInstance,
    } = dependencies,
    { leadCounts } = computerRatio(dependencies);

  return [
    new TurnStart(
      'civ1-difficulty:player/turn-start/city-costs',
      new Priority(900),
      new Criterion(
        (player: Player): boolean => !isHuman(player, clientRegistry)
      ),
      new Effect((player: Player): void =>
        cityRegistry.getByPlayer(player).forEach((city: City): void => {
          cityGrowthRegistry
            .getBy('city', city)
            .forEach((cityGrowth: CityGrowth): void => cityGrowth.setCost());

          if (!leadCounts()) {
            return;
          }

          cityBuildRegistry
            .getBy('city', city)
            .forEach((cityBuild: CityBuild): void => {
              const building = cityBuild.building();

              if (
                building !== null &&
                new BuildItem(building.item(), city, ruleRegistry)
                  .cost()
                  .value() !== cityBuild.cost().value()
              ) {
                cityBuild.reprice();
              }
            });
        })
      )
    ),
  ];
};

export default getRules;
