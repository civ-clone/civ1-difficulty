"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computerRatio = void 0;
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const level_1 = require("../level");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const Year_1 = require("@civ-clone/core-game-year/Year");
const Rank_1 = require("@civ-clone/core-power/Rules/Rank");
const RankedLead_1 = require("./RankedLead");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../isHuman");
const rank_1 = require("@civ-clone/core-power/lib/rank");
const isAD = (year) => {
    try {
        return year.value() >= 0;
    }
    catch (e) {
        // A game with no `YearRule` has no year: count it as BC, as civ1-science does.
        return false;
    }
};
/**
 * What a player's costs are measured against, as the game stands when it's asked (v474.05 `CityWorker.cs`,
 * `difficultyProductionRatio`): `productionRatio` for the level, less 2 for the computer players once it's AD, above
 * Warlord, while a human has the highest `Rank` (`Ranking == 7`, `GameEngine.cs` `F0_1238_0da1_RankPlayers`: a tie goes
 * to the player listed first, and the barbarians aren't ranked).
 */
const computerRatio = ({ clientRegistry = ClientRegistry_1.instance, gameDifficultyRegistry = GameDifficultyRegistry_1.instance, playerRegistry = PlayerRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance, turn = Turn_1.instance, year = Year_1.instance, } = {}) => {
    const leadCounts = () => (0, level_1.levelOf)(gameDifficultyRegistry) > level_1.LEAD_ABOVE && isAD(year), rank = () => {
        const [leader] = (0, rank_1.rankings)(playerRegistry.filter((player) => !(0, isBarbarian_1.isBarbarian)(player)), ruleRegistry), 
        // With no `Rank` rules, no one leads: everyone would tie.
        leads = leader !== undefined &&
            ruleRegistry.get(Rank_1.default).length > 0 &&
            (0, isHuman_1.default)(leader, clientRegistry);
        (0, RankedLead_1.rankedLeadsOf)(playerRegistry).rank(turn.value(), leads);
        return leads;
    }, humanLeads = () => {
        var _a;
        // v474.05 ranks the civilizations once a turn: build costs, the food box and whatever else reads the ratio agree
        //  all turn, whichever asks first, and in a game saved part way through it (`RankedLead`).
        if (!leadCounts()) {
            return false;
        }
        return (_a = (0, RankedLead_1.rankedLeadsOf)(playerRegistry).on(turn.value())) !== null && _a !== void 0 ? _a : rank();
    };
    return {
        humanLeads,
        leadCounts,
        rankLeader: () => {
            if (leadCounts()) {
                rank();
            }
        },
        ratio: (player) => {
            const human = (0, isHuman_1.default)(player, clientRegistry);
            return (0, level_1.productionRatio)((0, level_1.levelOf)(gameDifficultyRegistry), human, !human && humanLeads());
        },
    };
};
exports.computerRatio = computerRatio;
exports.default = exports.computerRatio;
//# sourceMappingURL=computerRatio.js.map