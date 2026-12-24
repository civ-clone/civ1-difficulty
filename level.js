"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.contentCitizens = exports.productionRatio = exports.LEAD_ABOVE = exports.levelOf = void 0;
const Difficulties_1 = require("./Difficulties");
/**
 * The level a game is played at, 0 (Chieftain) to 4 (Emperor).
 *
 * A game with no level set (one a host started without asking, or a test) plays at King. It's the level the manual
 * says the computer players play at, and the one where their production and growth cost what the rules list, so a
 * game that never chose a level builds and grows as it did before there were levels.
 */
const levelOf = (gameDifficultyRegistry) => { var _a; return ((_a = gameDifficultyRegistry.get()) !== null && _a !== void 0 ? _a : Difficulties_1.King).level(); };
exports.levelOf = levelOf;
/** The highest level at which the human's lead changes nothing: Warlord (v474.05 `DifficultyLevel > 1`). */
exports.LEAD_ABOVE = 1;
/**
 * What a player's production and growth are measured against, in tenths (v474.05 `CityWorker.cs` L217-L224): 10 for
 * the human, so their costs are as listed, and 16 - 2 × level for the computer players, so they pay 160% on Chieftain
 * down to 80% on Emperor. It scales every build cost, and the food a city needs to grow.
 *
 * Above Warlord, the computer's is 2 less once it is AD and the human leads, `humanLeads`: 100%, 80% and 60% on Prince,
 * King and Emperor. `lib/computerRatio` says when that is.
 */
const productionRatio = (level, human, humanLeads = false) => human ? 10 : 16 - 2 * level - (humanLeads && level > exports.LEAD_ABOVE ? 2 : 0);
exports.productionRatio = productionRatio;
/**
 * How many of a city's citizens are born content (v474.05 `CityWorker.cs` L1433-L1442): 6 - level for the human, so 6
 * on Chieftain down to 2 on Emperor, and always 3 for the computer players.
 */
const contentCitizens = (level, human) => human ? 6 - level : 3;
exports.contentCitizens = contentCitizens;
//# sourceMappingURL=level.js.map