import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Game from '@civ-clone/core-game/Game';
import PlayerRegistry from '@civ-clone/core-player/PlayerRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Whether a human led when the players were last ranked, and the turn that was. */
export class RankedLead extends DataObject {
  // Not `_turn`, which a loaded game fills with its own `Turn`.
  private _rankedTurn: number;
  private _humanLeads: boolean;

  constructor(rankedTurn: number, humanLeads: boolean) {
    super();

    this._rankedTurn = rankedTurn;
    this._humanLeads = humanLeads;

    this.addKey('humanLeads', 'rankedTurn');
  }

  humanLeads(): boolean {
    return this._humanLeads;
  }

  rankedTurn(): number {
    return this._rankedTurn;
  }

  set(rankedTurn: number, humanLeads: boolean): void {
    this._rankedTurn = rankedTurn;
    this._humanLeads = humanLeads;
  }
}

/** A game's last ranking: one, or none before the lead has counted. */
export class RankedLeadRegistry extends EntityRegistry<RankedLead> {
  constructor() {
    super(RankedLead);
  }

  /** Whether a human led as `turn` was ranked, or `null` if it hasn't been. */
  on(turn: number): boolean | null {
    const [last] = this.entries();

    return last !== undefined && last.rankedTurn() === turn
      ? last.humanLeads()
      : null;
  }

  rank(turn: number, humanLeads: boolean): void {
    const [last] = this.entries();

    if (last === undefined) {
      this.register(new RankedLead(turn, humanLeads));

      return;
    }

    last.set(turn, humanLeads);
  }
}

/** Saved with the game, so one loaded part way through a turn keeps that turn's leader. */
export const rankedLeads = defineExtension('civ1-difficulty:ranked-leads', {
  create: () => new RankedLeadRegistry(),
  disposition: 'state',
});

// By `PlayerRegistry`, as whatever reads the ratio is given a game's registries and not the game.
const registries = new WeakMap<PlayerRegistry, RankedLeadRegistry>();

/** Has `game`'s rankings kept in the game. */
export const keepRankedLeads = (game: Game): void => {
  game.classes.register(RankedLead);
  registries.set(game.players, game.extension(rankedLeads));
};

/** The rankings of the game `playerRegistry` is from: its own, or some kept only in memory for one it wasn't told of. */
export const rankedLeadsOf = (
  playerRegistry: PlayerRegistry
): RankedLeadRegistry => {
  const existing = registries.get(playerRegistry);

  if (existing !== undefined) {
    return existing;
  }

  const registry = new RankedLeadRegistry();

  registries.set(playerRegistry, registry);

  return registry;
};

export default RankedLead;
