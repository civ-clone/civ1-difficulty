# civ1-difficulty

Civilization's five difficulty levels, Chieftain (easiest) to Emperor (toughest), and the numbers that depend on them,
from v474.05.

- `Difficulties`: `Chieftain`, `Warlord`, `Prince`, `King` and `Emperor`, the `base-difficulty-*` levels, registered
  in the game's `availableDifficulties`. Civ1 has no sixth level, so `base-difficulty-deity` is not registered.
- `levelOf(game.difficulty)`: the level, 0 to 4. A game with no level set plays at King, where the
  computer players' costs are the ones the rules list.
- `isHuman(player, game.clients)`: whether a person plays `player`. Most of what the level changes applies to the human
  only, or to the computer players only.
- `contentCitizens(level, human)` and `productionRatio(level, human, humanLeads)`: the content citizens a city starts
  with, and what production and growth are measured against (in tenths).
- `computerRatio(dependencies)`, in `lib/computerRatio`: `ratio(player)` is what a player's costs are measured against
  as the game stands. On Prince, King and Emperor, the computer players' is 2 less from AD while a human has the highest
  rank (`core-power`). They're ranked once a turn, which is saved with the game (`lib/RankedLead`).

The rules here make the computer players pay `ratio / 10` of every build cost, and work out their cities' costs again
as each of their turns starts: the food box always, and what's being built while the lead can change it. The other packages read the level in
their own rules: content citizens and the empire-size penalty (`civ1-city-happiness`), research costs (`civ1-science`),
the food box (`civ1-city`) and Chieftain's starting gold (`civ1-treasury`).
