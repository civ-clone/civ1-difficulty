import { hydrate, registerClasses, save } from '@civ-clone/core-save-game';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { King } from '../Difficulties';
import Player from '@civ-clone/core-player/Player';
import Rank from '@civ-clone/core-power/Rules/Rank';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import YearRule from '@civ-clone/core-game-year/Rules/Year';
import computerRatio from '../lib/computerRatio';
import { expect } from 'chai';
import { rankedLeads } from '../lib/RankedLead';
import { register } from '../registerRules';

// A save names each player's civilization.
class Roman extends Civilization {}
class Greek extends Civilization {}

describe('a turn’s leader', (): void => {
  const setUp = (year: number = 1) => {
    const game = new Game(),
      // By place in the list, as a loaded game's players aren't the same objects.
      scores = [2, 1];

    game.rules.register(
      new YearRule(new Effect((): number => year)),
      new Rank(
        new Effect(
          (player: Player): number =>
            scores[game.players.entries().indexOf(player)]
        )
      )
    );
    register(game);
    game.availableDifficulties.register(King);
    game.civilizations.register(Roman, Greek);
    registerClasses(game);
    game.engine.registerPlugins({ 'civ1-difficulty': '0.1.3' });

    return {
      begin: (): void => {
        game.turn.increment();
        game.rules.process(Start, game.turn);
      },
      game,
      ratios: computerRatio({
        clientRegistry: game.clients,
        gameDifficultyRegistry: game.difficulty,
        playerRegistry: game.players,
        ruleRegistry: game.rules,
        turn: game.turn,
        year: game.year,
      }),
      scores,
      seat: (): void => {
        const [person, rival] = game.players.entries();

        game.clients.register(new Client(person), new AIClient(rival));
      },
    };
  };

  const started = (year?: number) => {
    const played = setUp(year);

    [Roman, Greek].forEach((CivilizationType): void => {
      const player = new Player(played.game.rules);

      player.setCivilization(new CivilizationType());
      played.game.players.register(player);
    });
    played.game.difficulty.set(King);
    played.seat();
    played.begin();

    return played;
  };

  it('is kept by a game saved after the lead changed, until its next turn', (): void => {
    const played = started(),
      loaded = setUp();

    played.scores[0] = 0;
    expect(played.ratios.humanLeads()).true;

    hydrate(JSON.parse(JSON.stringify(save(played.game))), loaded.game);
    loaded.scores[0] = 0;
    loaded.seat();

    expect(loaded.game.turn.value()).equal(1);
    expect(loaded.ratios.humanLeads()).true;
    expect(loaded.ratios.ratio(loaded.game.players.entries()[1])).equal(8);

    loaded.begin();
    expect(loaded.ratios.humanLeads()).false;
  });

  it('is ranked again in one game, and not another', (): void => {
    const one = started(),
      other = started();

    one.scores[0] = 0;
    one.begin();
    expect([one.ratios.humanLeads(), other.ratios.humanLeads()]).eql([
      false,
      true,
    ]);
    expect(one.game.extension(rankedLeads).length).equal(1);
  });

  it('isn’t in a game where the lead has never counted', (): void => {
    expect(started(-20).game.extension(rankedLeads).length).equal(0);
  });
});
