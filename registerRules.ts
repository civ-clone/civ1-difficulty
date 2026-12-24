import buildCost from './Rules/City/build-cost';
import playerTurnStart from './Rules/Player/turn-start';
import { keepRankedLeads } from './lib/RankedLead';
import turnStart from './Rules/Turn/start';
import { Game, defaultGame } from '@civ-clone/core-game';

export const register = (game: Game): void => {
  const dependencies = {
    clientRegistry: game.clients,
    gameDifficultyRegistry: game.difficulty,
    playerRegistry: game.players,
    ruleRegistry: game.rules,
    turn: game.turn,
    year: game.year,
  };

  keepRankedLeads(game);

  game.rules.register(
    ...buildCost(game.difficulty, game.clients, dependencies),
    ...turnStart(dependencies),
    ...playerTurnStart(
      game.cities,
      game.cityBuilds,
      game.cityGrowth,
      dependencies
    )
  );
};

// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
register(defaultGame);

export default register;
