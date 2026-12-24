"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rankedLeadsOf = exports.keepRankedLeads = exports.rankedLeads = exports.RankedLeadRegistry = exports.RankedLead = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Whether a human led when the players were last ranked, and the turn that was. */
class RankedLead extends DataObject_1.DataObject {
    constructor(rankedTurn, humanLeads) {
        super();
        this._rankedTurn = rankedTurn;
        this._humanLeads = humanLeads;
        this.addKey('humanLeads', 'rankedTurn');
    }
    humanLeads() {
        return this._humanLeads;
    }
    rankedTurn() {
        return this._rankedTurn;
    }
    set(rankedTurn, humanLeads) {
        this._rankedTurn = rankedTurn;
        this._humanLeads = humanLeads;
    }
}
exports.RankedLead = RankedLead;
/** A game's last ranking: one, or none before the lead has counted. */
class RankedLeadRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(RankedLead);
    }
    /** Whether a human led as `turn` was ranked, or `null` if it hasn't been. */
    on(turn) {
        const [last] = this.entries();
        return last !== undefined && last.rankedTurn() === turn
            ? last.humanLeads()
            : null;
    }
    rank(turn, humanLeads) {
        const [last] = this.entries();
        if (last === undefined) {
            this.register(new RankedLead(turn, humanLeads));
            return;
        }
        last.set(turn, humanLeads);
    }
}
exports.RankedLeadRegistry = RankedLeadRegistry;
/** Saved with the game, so one loaded part way through a turn keeps that turn's leader. */
exports.rankedLeads = (0, Extension_1.defineExtension)('civ1-difficulty:ranked-leads', {
    create: () => new RankedLeadRegistry(),
    disposition: 'state',
});
// By `PlayerRegistry`, as whatever reads the ratio is given a game's registries and not the game.
const registries = new WeakMap();
/** Has `game`'s rankings kept in the game. */
const keepRankedLeads = (game) => {
    game.classes.register(RankedLead);
    registries.set(game.players, game.extension(exports.rankedLeads));
};
exports.keepRankedLeads = keepRankedLeads;
/** The rankings of the game `playerRegistry` is from: its own, or some kept only in memory for one it wasn't told of. */
const rankedLeadsOf = (playerRegistry) => {
    const existing = registries.get(playerRegistry);
    if (existing !== undefined) {
        return existing;
    }
    const registry = new RankedLeadRegistry();
    registries.set(playerRegistry, registry);
    return registry;
};
exports.rankedLeadsOf = rankedLeadsOf;
exports.default = RankedLead;
//# sourceMappingURL=RankedLead.js.map