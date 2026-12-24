import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Game from '@civ-clone/core-game/Game';
import PlayerRegistry from '@civ-clone/core-player/PlayerRegistry';
/** Whether a human led when the players were last ranked, and the turn that was. */
export declare class RankedLead extends DataObject {
  private _rankedTurn;
  private _humanLeads;
  constructor(rankedTurn: number, humanLeads: boolean);
  humanLeads(): boolean;
  rankedTurn(): number;
  set(rankedTurn: number, humanLeads: boolean): void;
}
/** A game's last ranking: one, or none before the lead has counted. */
export declare class RankedLeadRegistry extends EntityRegistry<RankedLead> {
  constructor();
  /** Whether a human led as `turn` was ranked, or `null` if it hasn't been. */
  on(turn: number): boolean | null;
  rank(turn: number, humanLeads: boolean): void;
}
/** Saved with the game, so one loaded part way through a turn keeps that turn's leader. */
export declare const rankedLeads: import('@civ-clone/core-game/Extension').Extension<RankedLeadRegistry>;
/** Has `game`'s rankings kept in the game. */
export declare const keepRankedLeads: (game: Game) => void;
/** The rankings of the game `playerRegistry` is from: its own, or some kept only in memory for one it wasn't told of. */
export declare const rankedLeadsOf: (
  playerRegistry: PlayerRegistry
) => RankedLeadRegistry;
export default RankedLead;
