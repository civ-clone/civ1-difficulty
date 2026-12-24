"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const computerRatio_1 = require("../../lib/computerRatio");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Start_1 = require("@civ-clone/core-turn-based-game/Rules/Start");
// v474.05 ranks the civilizations between turns, after the uprisings and disasters, so what's done in a turn counts
//  from the next. The leader is ranked the first time it's asked for in a turn (`computerRatio`), so it's asked here,
//  before anyone moves.
const getRules = (dependencies = {}) => {
    const { humanLeads } = (0, computerRatio_1.default)(dependencies);
    return [
        new Start_1.default('civ1-difficulty:turn/start/rank-leader', new Priorities_1.Low(), new Effect_1.default(() => {
            humanLeads();
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=start.js.map