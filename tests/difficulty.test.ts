import { Chieftain, Emperor, King, Prince, Warlord } from '../Difficulties';
import { contentCitizens, levelOf, productionRatio } from '../level';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import { Year } from '@civ-clone/core-game-year/Year';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import BuildItem from '@civ-clone/core-city-build/BuildItem';
import Client from '@civ-clone/core-client/Client';
import ClientRegistry from '@civ-clone/core-client/ClientRegistry';
import GameDifficultyRegistry from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import { Settlers, Warrior } from '@civ-clone/civ1-unit/Units';
import AvailableCityBuildItemsRegistry from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import Build from '@civ-clone/core-city-build/Rules/Build';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityGrowthRegistry from '@civ-clone/core-city-growth/CityGrowthRegistry';
import CityRegistry from '@civ-clone/core-city/CityRegistry';
import Cost from '@civ-clone/core-city-growth/Rules/Cost';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import PlayerRegistry from '@civ-clone/core-player/PlayerRegistry';
import Rank from '@civ-clone/core-power/Rules/Rank';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Game from '@civ-clone/core-game/Game';
import { High } from '@civ-clone/core-rule/Priorities';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import YearKey from '@civ-clone/core-game-year/Rules/YearKey';
import YearRule from '@civ-clone/core-game-year/Rules/Year';
import { register } from '../registerRules';
import computerRatio from '../lib/computerRatio';
import turnStart from '../Rules/Player/turn-start';
import buildCostModifiers from '../Rules/City/build-cost';
import buildCosts from '@civ-clone/civ1-unit/Rules/City/buildCost';
import { expect } from 'chai';
import isHuman from '../isHuman';
import setUpCity from '@civ-clone/civ1-city/tests/lib/setUpCity';

describe('levels', (): void => {
  it('are numbered 0 (Chieftain) to 4 (Emperor)', (): void => {
    expect(
      [Chieftain, Warlord, Prince, King, Emperor].map((Level) => Level.level())
    ).eql([0, 1, 2, 3, 4]);
  });

  it('play at King when none is set', (): void => {
    const gameDifficultyRegistry = new GameDifficultyRegistry();

    expect(levelOf(gameDifficultyRegistry)).equal(3);

    gameDifficultyRegistry.set(Emperor);

    expect(levelOf(gameDifficultyRegistry)).equal(4);
  });

  it('give the human 6 content citizens down to 2, and the computer 3', (): void => {
    expect([0, 1, 2, 3, 4].map((level) => contentCitizens(level, true))).eql([
      6, 5, 4, 3, 2,
    ]);
    expect([0, 1, 2, 3, 4].map((level) => contentCitizens(level, false))).eql([
      3, 3, 3, 3, 3,
    ]);
  });

  it('measure the computer against 16 down to 8, and the human against 10', (): void => {
    expect([0, 1, 2, 3, 4].map((level) => productionRatio(level, false))).eql([
      16, 14, 12, 10, 8,
    ]);
    expect([0, 1, 2, 3, 4].map((level) => productionRatio(level, true))).eql([
      10, 10, 10, 10, 10,
    ]);
  });
});

describe('the lead', (): void => {
  const AD = 1,
    BC = -20,
    setUp = async (
      Level: typeof Chieftain,
      { human = 100, computer = 50, year = AD } = {}
    ) => {
      const ruleRegistry = new RuleRegistry(),
        clientRegistry = new ClientRegistry(),
        gameDifficultyRegistry = new GameDifficultyRegistry(),
        playerRegistry = new PlayerRegistry(),
        cityBuildRegistry = new CityBuildRegistry(),
        cityGrowthRegistry = new CityGrowthRegistry(),
        cityRegistry = new CityRegistry(),
        turn = new Turn(),
        now = { year },
        city = await setUpCity({ ruleRegistry }),
        rival = city.player(),
        person = new Player(),
        scores = new Map([
          [person, human],
          [rival, computer],
        ]),
        dependencies = {
          clientRegistry,
          gameDifficultyRegistry,
          playerRegistry,
          ruleRegistry,
          turn,
          year: { value: () => now.year } as Year,
        },
        ratios = computerRatio(dependencies);

      gameDifficultyRegistry.set(Level);
      clientRegistry.register(new Client(person), new AIClient(rival));
      playerRegistry.register(rival, person);
      cityRegistry.register(city);
      ruleRegistry.register(
        new Rank(new Effect((player: Player) => scores.get(player) ?? 0)),
        ...buildCosts(),
        ...buildCostModifiers(
          gameDifficultyRegistry,
          clientRegistry,
          dependencies
        ),
        new Cost(
          new Effect(
            (cityGrowth: CityGrowth) =>
              ratios.ratio(cityGrowth.city().player()) * (cityGrowth.size() + 1)
          )
        ),
        ...turnStart(
          cityRegistry,
          cityBuildRegistry,
          cityGrowthRegistry,
          dependencies
        )
      );

      const available = new AvailableCityBuildItemsRegistry(),
        cityBuild = new CityBuild(city, available, ruleRegistry),
        cityGrowth = new CityGrowth(city, ruleRegistry);

      ruleRegistry.register(
        new Build(new Effect((): Criterion => new Criterion(() => true)))
      );
      available.register(Settlers);
      cityBuildRegistry.register(cityBuild);
      cityGrowthRegistry.register(cityGrowth);
      cityBuild.build(Settlers);

      return {
        cityBuild,
        cityGrowth,
        now,
        person,
        ratios,
        rival,
        scores,
        startTurn: (player: Player): void =>
          void ruleRegistry.process(TurnStart, player),
        turn,
      };
    };

  it('takes 2 more off the computer’s from Prince up, and nothing off the human’s', (): void => {
    expect(
      [0, 1, 2, 3, 4].map((level) => productionRatio(level, false, true))
    ).eql([16, 14, 10, 8, 6]);
    expect(
      [0, 1, 2, 3, 4].map((level) => productionRatio(level, true, true))
    ).eql([10, 10, 10, 10, 10]);
  });

  it('counts from AD, while a human ranks first', async (): Promise<void> => {
    const led = await setUp(King),
      behind = await setUp(King, { human: 40 }),
      early = await setUp(King, { year: BC }),
      easy = await setUp(Warlord);

    expect(led.ratios.ratio(led.rival)).equal(8);
    expect(led.ratios.ratio(led.person)).equal(10);
    expect(behind.ratios.ratio(behind.rival)).equal(10);
    expect(early.ratios.ratio(early.rival)).equal(10);
    expect(easy.ratios.ratio(easy.rival)).equal(14);
    expect(easy.ratios.humanLeads()).false;
  });

  it('starts in the year 0, and gives a tie to the player listed first', async (): Promise<void> => {
    const zero = await setUp(King, { year: 0 }),
      tie = await setUp(King, { human: 50 });

    expect(zero.ratios.humanLeads()).true;
    // The computer player is registered first.
    expect(tie.ratios.humanLeads()).false;
  });

  it('is no one’s with no way to rank them', (): void => {
    const person = new Player(),
      clientRegistry = new ClientRegistry(),
      playerRegistry = new PlayerRegistry();

    clientRegistry.register(new Client(person));
    playerRegistry.register(person);

    expect(
      computerRatio({
        clientRegistry,
        playerRegistry,
        gameDifficultyRegistry: new GameDifficultyRegistry(),
        ruleRegistry: new RuleRegistry(),
        turn: new Turn(),
        year: { value: () => 1 } as Year,
      }).humanLeads()
    ).false;
  });

  it('is worked out once a turn', async (): Promise<void> => {
    const { person, ratios, rival, scores, turn } = await setUp(King);

    expect(ratios.ratio(rival)).equal(8);
    scores.set(person, 0);
    expect(ratios.ratio(rival)).equal(8);
    turn.increment();
    expect(ratios.ratio(rival)).equal(10);
  });

  it('changes what a computer player is already building and its food box as its turn starts, both ways', async (): Promise<void> => {
    const {
      cityBuild,
      cityGrowth,
      now,
      person,
      rival,
      scores,
      startTurn,
      turn,
    } = await setUp(Emperor, { year: BC });

    cityBuild.progress().add(7);
    expect([cityBuild.cost().value(), cityGrowth.cost().value()]).eql([32, 16]);

    now.year = AD;
    turn.increment();
    startTurn(person);
    expect([cityBuild.cost().value(), cityGrowth.cost().value()]).eql([32, 16]);
    startTurn(rival);
    expect([cityBuild.cost().value(), cityGrowth.cost().value()]).eql([24, 12]);
    expect(cityBuild.progress().value()).equal(7);
    expect(cityBuild.building()!.item()).equal(Settlers);

    scores.set(person, 0);
    turn.increment();
    startTurn(rival);
    expect([cityBuild.cost().value(), cityGrowth.cost().value()]).eql([32, 16]);
  });

  // As in a game saved before the box followed the level, or in a city a person has just lost to a civil war.
  it('puts right a food box that isn’t the computer player’s own, in BC too', async (): Promise<void> => {
    const { cityGrowth, person, rival, startTurn } = await setUp(Emperor, {
      year: BC,
    });

    cityGrowth.cost().set(20);
    startTurn(person);
    expect(cityGrowth.cost().value()).equal(20);
    startTurn(rival);
    expect(cityGrowth.cost().value()).equal(16);
  });
});

describe('the rules, as a game has them', (): void => {
  const inGame = async (Level: typeof Chieftain) => {
    const game = new Game(),
      barbarians = new Player(game.rules),
      person = new Player(game.rules),
      now = { year: 1 },
      scores = new Map<Player, number>();

    let paidWith: number | null = null;

    game.rules.register(
      new YearRule(new Effect((): number => now.year)),
      new YearKey(new Effect((): number => now.year)),
      new Rank(new Effect((player: Player) => scores.get(player) ?? 0)),
      new Build(new Effect((): Criterion => new Criterion(() => true))),
      ...buildCosts(),
      // As the cities' yields are processed, which is when a build is completed.
      new TurnStart(
        new High(),
        new Effect((): void => {
          paidWith = game.cityBuilds.entries()[0].cost().value();
        })
      )
    );
    register(game);

    const city = await setUpCity({ ruleRegistry: game.rules }),
      rival = city.player(),
      cityBuild = new CityBuild(city, game.availableCityBuildItems, game.rules);

    barbarians.setCivilization(new Barbarian());
    game.difficulty.set(Level);
    game.clients.register(
      new Client(person),
      new AIClient(rival),
      new AIClient(barbarians)
    );
    game.players.register(barbarians, rival, person);
    game.cities.register(city);
    game.availableCityBuildItems.register(Settlers);
    game.cityBuilds.register(cityBuild);
    scores.set(person, 2).set(rival, 1).set(barbarians, 3);

    return {
      cityBuild,
      now,
      paidWith: () => paidWith,
      person,
      rival,
      rules: game.rules,
      scores,
      begin: (): void => {
        game.turn.increment();
        game.rules.process(Start, game.turn);
      },
      startTurn: (player: Player): void =>
        void game.rules.process(TurnStart, player),
    };
  };

  it('price a build again before the turn’s yields can complete it, whatever the barbarians’ rank', async (): Promise<void> => {
    const { begin, cityBuild, now, paidWith, rival, startTurn } = await inGame(
      Emperor
    );

    now.year = -20;
    begin();
    cityBuild.build(Settlers);
    startTurn(rival);
    expect(paidWith()).equal(32);

    now.year = 1;
    begin();
    startTurn(rival);
    expect(paidWith()).equal(24);
  });

  it('rank the leader as the turn begins, so what’s done in it counts from the next', async (): Promise<void> => {
    const { begin, cityBuild, paidWith, person, rival, scores, startTurn } =
      await inGame(King);

    begin();
    cityBuild.build(Settlers);
    scores.set(person, 0);
    startTurn(rival);
    expect(paidWith()).equal(32);

    begin();
    startTurn(rival);
    expect(paidWith()).equal(40);
  });

  // civ-clone/web-renderer#2374: a disaster that shrinks a computer player's city prices its food box again, by the lead.
  it('rank the leader after the turn’s disasters, though one has asked who leads', async (): Promise<void> => {
    const {
      begin,
      cityBuild,
      paidWith,
      person,
      rival,
      rules,
      scores,
      startTurn,
    } = await inGame(King);

    begin();
    cityBuild.build(Settlers);
    rules.register(
      new Start(
        new Effect((): void => {
          cityBuild.reprice();
          scores.set(person, 0);
        })
      )
    );
    begin();
    startTurn(rival);
    expect(paidWith()).equal(40);
  });
});

describe('isHuman', (): void => {
  it("is true only for a player whose client isn't a computer player's", (): void => {
    const clientRegistry = new ClientRegistry(),
      human = new Player(),
      computer = new Player(),
      unattached = new Player();

    clientRegistry.register(new Client(human), new AIClient(computer));

    expect(isHuman(human, clientRegistry)).true;
    expect(isHuman(computer, clientRegistry)).false;
    expect(isHuman(unattached, clientRegistry)).false;
  });
});

describe('build costs', (): void => {
  const costFor = async (
    Level: typeof Chieftain,
    human: boolean,
    Item: typeof Warrior
  ): Promise<number> => {
    const ruleRegistry = new RuleRegistry(),
      clientRegistry = new ClientRegistry(),
      gameDifficultyRegistry = new GameDifficultyRegistry(),
      city = await setUpCity({ ruleRegistry });

    gameDifficultyRegistry.set(Level);
    clientRegistry.register(
      human ? new Client(city.player()) : new AIClient(city.player())
    );
    ruleRegistry.register(
      ...buildCosts(),
      ...buildCostModifiers(gameDifficultyRegistry, clientRegistry)
    );

    return new BuildItem(Item, city, ruleRegistry).cost().value();
  };

  it('are 160% for a computer player on Chieftain', async (): Promise<void> => {
    expect(await costFor(Chieftain, false, Warrior)).equal(16);
    expect(await costFor(Chieftain, false, Settlers)).equal(64);
  });

  it('are 80% for a computer player on Emperor', async (): Promise<void> => {
    expect(await costFor(Emperor, false, Settlers)).equal(32);
  });

  it('are as listed for the human at every level', async (): Promise<void> => {
    expect(await costFor(Chieftain, true, Warrior)).equal(10);
    expect(await costFor(Emperor, true, Settlers)).equal(40);
  });
});
