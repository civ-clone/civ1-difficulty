import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { RatioDependencies } from '../../lib/computerRatio';
export declare const getRules: (
  cityRegistry?: CityRegistry,
  cityBuildRegistry?: CityBuildRegistry,
  cityGrowthRegistry?: CityGrowthRegistry,
  dependencies?: RatioDependencies
) => TurnStart[];
export default getRules;
