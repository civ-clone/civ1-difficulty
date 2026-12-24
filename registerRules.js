"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const build_cost_1 = require("./Rules/City/build-cost");
const turn_start_1 = require("./Rules/Player/turn-start");
const RankedLead_1 = require("./lib/RankedLead");
const start_1 = require("./Rules/Turn/start");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => {
    const dependencies = {
        clientRegistry: game.clients,
        gameDifficultyRegistry: game.difficulty,
        playerRegistry: game.players,
        ruleRegistry: game.rules,
        turn: game.turn,
        year: game.year,
    };
    (0, RankedLead_1.keepRankedLeads)(game);
    game.rules.register(...(0, build_cost_1.default)(game.difficulty, game.clients, dependencies), ...(0, start_1.default)(dependencies), ...(0, turn_start_1.default)(game.cities, game.cityBuilds, game.cityGrowth, dependencies));
};
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map