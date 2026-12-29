// Nine Craft: the Gamble chapter. Each quest there has one "Roll the dice" reward, and this decides what it does.
// Change the odds in RULES. win + lose + bad should add up to 100.
// The odds are also written in the quest text, so change them there too.

const GAMES = {
  '3F225EC061382557': 'iron',
  '3C4A195B01C81ECA': 'coin',
  '7A51ADEC86EA8CB8': 'odd',
  '5662C455BDA64F22': 'daily',
  '3C189675FC63637E': 'dia',
  '158C9F373E01D352': 'pearl',
  '592E4A9F94706D85': 'lvl10',
  '143B84C6433EEBE8': 'red',
  '14A7B38A1A85B71E': 'blue',
  '17FF49A6CCB2B2BF': 'green',
  '70089864CCC0B38B': 'neth',
  '7BB89BE23CA02C18': 'star',
  '7D1FE80789D7E96B': 'lvl30',
  '3A9BF6AA9753AE5C': 'bounty',
  '35A71C705B49F923': 'curse',
  '78B7A8A82358984C': 'atm',
  '1F9B7778A6A872BD': 'lvl100',
  '1C8D157752D5DDD9': 'egg',
  '7E3EEEE7ECE8E0F3': 'boss',
  '3F2AA243B0A6E4A3': 'ult'
}

const RULES = {
  iron:   { win: 45, lose: 40, bad: 15, prize: 'pocket', luck: 'pocket' },
  coin:   { win: 45, lose: 40, bad: 15, prize: 'coin',   luck: 'pocket' },
  odd:    { win: 45, lose: 40, bad: 15, prize: 'odd',    luck: 'pocket' },
  daily:  { win: 55, lose: 20, bad: 25, prize: 'daily',  luck: 'pocket' },
  dia:    { win: 40, lose: 40, bad: 20, prize: 'ante',   luck: 'ante' },
  pearl:  { win: 40, lose: 40, bad: 20, prize: 'ante',   luck: 'ante' },
  lvl10:  { win: 40, lose: 40, bad: 20, prize: 'ante',   luck: 'ante' },
  red:    { win: 100 / 3, lose: 100 / 3, bad: 100 / 3, prize: 'ante', luck: 'ante' },
  blue:   { win: 100 / 3, lose: 100 / 3, bad: 100 / 3, prize: 'ante', luck: 'ante' },
  green:  { win: 100 / 3, lose: 100 / 3, bad: 100 / 3, prize: 'ante', luck: 'ante' },
  neth:   { win: 35, lose: 40, bad: 25, prize: 'high',   luck: 'high' },
  star:   { win: 35, lose: 40, bad: 25, prize: 'high',   luck: 'high' },
  lvl30:  { win: 35, lose: 40, bad: 25, prize: 'high',   luck: 'high' },
  bounty: { win: 35, lose: 40, bad: 25, prize: 'bounty', luck: 'high' },
  curse:  { win: 50, lose: 10, bad: 40, prize: 'curse',  luck: 'curse' },
  atm:    { win: 30, lose: 40, bad: 30, prize: 'allin',  luck: 'allin' },
  lvl100: { win: 30, lose: 40, bad: 30, prize: 'allin',  luck: 'allin' },
  egg:    { win: 30, lose: 40, bad: 30, prize: 'egg',    luck: 'allin' },
  boss:   { win: 30, lose: 40, bad: 30, prize: 'boss',   luck: 'allin' },
  ult:    { win: 20, lose: 30, bad: 50, prize: 'ult',    luck: 'death' }
}

// how many rolls on the pack's own reward tables
const PRIZES = {
  pocket: { common: 3, uncommon: 2 },
  ante:   { uncommon: 3, rare: 1 },
  high:   { rare: 3, epic: 1 },
  bounty: { rare: 2 },
  curse:  { rare: 2, epic: 1 },
  allin:  { epic: 3 },
  egg:    { epic: 3 }, // plus the egg back
  boss:   { epic: 2 },
  ult:    { epic: 8 }
}
const TABLES = { common: '5506C406212DA55E', uncommon: '145E0BA29DF86092', rare: '2ADA036EBC37FC74', epic: '162C389E93C6AC29' }
const JACKPOT = 1 // out of 100, only in The Ultimate Gamble, taken from its win chance
const WIN_TIMES = 2
const JACKPOT_TIMES = 4
// what The Ultimate Gamble costs. A win pays it back twice, the jackpot four times. Keep this the same as the quest's tasks.
const ULTIMATE_BET = ['32x minecraft:nether_star', '8x minecraft:netherite_block', '64x allthemodium:allthemodium_ingot', '32x allthemodium:vibranium_ingot', '16x allthemodium:unobtainium_ingot']
const JUNK = ['minecraft:dirt', 'minecraft:poisonous_potato', 'minecraft:dead_bush', 'minecraft:stick', 'minecraft:rotten_flesh']

const $GambleFile = Java.loadClass('dev.ftb.mods.ftbquests.quest.ServerQuestFile')

function gambleRoll() { return Math.random() * 100 }
function gamblePick(list) { return list[Math.floor(Math.random() * list.length)] }
function gambleRun(player, command) { player.server.runCommandSilent('execute at ' + player.username + ' run ' + command) }
function gambleTitle(player, title, subtitle, color) {
  let who = player.username
  player.server.runCommandSilent('title ' + who + ' times 5 50 15')
  player.server.runCommandSilent('title ' + who + ' subtitle ' + JSON.stringify({ text: subtitle, color: 'gray' }))
  player.server.runCommandSilent('title ' + who + ' title ' + JSON.stringify({ text: title, color: color, bold: true }))
}
function gambleSound(player, sound) { gambleRun(player, 'playsound ' + sound + ' master ' + player.username + ' ~ ~ ~ 1 1') }
function gambleTell(player, text, color) { player.server.runCommandSilent('tellraw ' + player.username + ' ' + JSON.stringify({ text: text, color: color })) }
function gambleShout(player, text, color) { player.server.runCommandSilent('tellraw @a ' + JSON.stringify({ text: text, color: color })) }

function gambleLoot(player, tableName, rolls) {
  $GambleFile.INSTANCE.getRewardTables().forEach(table => {
    if (String(table) !== TABLES[tableName]) return
    for (let i = 0; i < rolls; i++) {
      table.generateWeightedRandomRewards(player.getRandom(), 1, false).forEach(r => r.getReward().claim(player, true))
    }
  })
}

function gamblePayBet(player, times) {
  for (let i = 0; i < times; i++) ULTIMATE_BET.forEach(item => player.give(Item.of(item)))
}

function gambleWin(player, prize) {
  gambleSound(player, 'minecraft:entity.player.levelup')
  if (prize == 'coin') {
    player.give(Item.of('minecraft:gold_ingot', 32))
    return gambleTitle(player, 'HEADS!', 'You doubled your gold.', 'gold')
  }
  if (prize == 'odd') {
    let n = gambleRoll()
    let found = n < 50 ? 'common' : n < 85 ? 'uncommon' : n < 98 ? 'rare' : 'epic'
    gambleLoot(player, found, 1)
    return gambleTitle(player, 'DEAL!', 'You got something ' + found + '.', 'gold')
  }
  if (prize == 'daily') {
    gambleLoot(player, 'uncommon', 2)
    if (gambleRoll() < 10) gambleLoot(player, 'rare', 1)
    return gambleTitle(player, 'YOU WIN!', 'Come back tomorrow.', 'gold')
  }
  // the bet is paid first, so it gets the free slots
  if (prize == 'ult') gamblePayBet(player, WIN_TIMES)
  if (prize == 'egg') player.give(Item.of('minecraft:dragon_egg'))
  let rolls = PRIZES[prize]
  Object.keys(rolls).forEach(t => gambleLoot(player, t, rolls[t]))
  gambleTitle(player, 'YOU WIN!', 'Quit while you are ahead.', 'gold')
  if (prize == 'ult') gambleShout(player, player.username + ' played The Ultimate Gamble and won!', 'gold')
}

function gambleJackpot(player) {
  gamblePayBet(player, JACKPOT_TIMES)
  gambleLoot(player, 'epic', 8)
  gambleTitle(player, 'JACKPOT!', 'The house is furious.', 'gold')
  gambleSound(player, 'minecraft:ui.toast.challenge_complete')
  gambleShout(player, player.username + ' hit the JACKPOT in The Ultimate Gamble!', 'gold')
}

function gambleLose(player, free) {
  player.give(Item.of(gamblePick(JUNK)))
  gambleSound(player, 'minecraft:entity.villager.no')
  gambleTitle(player, 'YOU LOSE', free ? 'Nothing for you this time.' : 'The house keeps your bet.', 'gray')
}

function gambleEffect(player, effect, seconds, level) { player.potionEffects.add(effect, seconds * 20, level, false, true) }
function gambleLevels(player, amount) { player.addXPLevels(-Math.min(amount, player.getXpLevel())) }

const ANGRY = {
  chickens() { return ['~1 ~ ~', '~-1 ~ ~', '~ ~ ~1'].map(at => 'summon minecraft:chicken ' + at + ' {IsChickenJockey:1b,Passengers:[{id:"minecraft:zombie",IsBaby:1b}]}') },
  pack() { return ['~2 ~ ~', '~-2 ~ ~', '~ ~ ~2', '~ ~ ~-2'].map(at => 'summon minecraft:husk ' + at).concat(['summon minecraft:vindicator ~1 ~ ~1', 'summon minecraft:vindicator ~-1 ~ ~-1']) },
  collector() {
    return ['summon minecraft:wither_skeleton ~2 ~ ~ {CustomName:\'{"text":"The Debt Collector","color":"red"}\',CustomNameVisible:1b,Glowing:1b,Health:150f,DeathLootTable:"minecraft:empty",' +
      'attributes:[{id:"minecraft:generic.max_health",base:150},{id:"minecraft:generic.attack_damage",base:8},{id:"minecraft:generic.movement_speed",base:0.33}],' +
      'HandItems:[{id:"minecraft:netherite_sword",count:1},{}],HandDropChances:[0f,0f]}']
  }
}
function gambleSpawn(player, what) { ANGRY[what]().forEach(c => gambleRun(player, c)) }

function gambleBad(player, luck) {
  let coin = Math.random() < 0.5
  gambleSound(player, 'minecraft:entity.wither.spawn')
  if (luck == 'pocket') {
    if (coin) {
      gambleEffect(player, 'minecraft:slowness', 60, 1)
      gambleEffect(player, 'minecraft:hunger', 60, 1)
      gambleTitle(player, 'BAD LUCK', 'You feel slow and hungry.', 'red')
    } else {
      gambleSpawn(player, 'chickens')
      gambleTitle(player, 'BAD LUCK', 'The chickens are angry.', 'red')
    }
  } else if (luck == 'ante') {
    if (coin) {
      gambleEffect(player, 'minecraft:blindness', 30, 0)
      gambleTitle(player, 'BAD LUCK', 'Who turned off the lights?', 'red')
    } else {
      gambleLevels(player, 5)
      gambleTitle(player, 'BAD LUCK', 'You lost up to 5 levels.', 'red')
    }
  } else if (luck == 'high') {
    if (coin) {
      player.setHealth(1)
      gambleTitle(player, 'BAD LUCK', 'Half a heart left.', 'red')
    } else {
      gambleSpawn(player, 'pack')
      gambleTitle(player, 'BAD LUCK', 'They want their money.', 'red')
    }
  } else if (luck == 'curse') {
    gambleEffect(player, 'minecraft:blindness', 30, 0)
    gambleLevels(player, 15)
    gambleSpawn(player, 'pack')
    gambleTitle(player, 'CURSED', 'You were warned.', 'dark_red')
  } else if (luck == 'allin') {
    if (coin) {
      gambleLevels(player, Math.ceil(player.getXpLevel() / 2))
      gambleTitle(player, 'BAD LUCK', 'Half your levels are gone.', 'red')
    } else {
      gambleSpawn(player, 'collector')
      gambleTitle(player, 'BAD LUCK', 'The Debt Collector is here.', 'red')
    }
  } else if (luck == 'death') {
    gambleTitle(player, 'YOU DIED', 'The house always wins.', 'dark_red')
    gambleShout(player, player.username + ' played The Ultimate Gamble and lost everything.', 'red')
    // more than once, because some charms and poppets cancel the first death
    for (let i = 0; i < 5 && player.isAlive(); i++) player.kill()
  }
}

function playGamble(player, game) {
  let rule = RULES[game], n = gambleRoll()
  if (game == 'ult' && n < JACKPOT) return gambleJackpot(player)
  if (n < rule.win) return gambleWin(player, rule.prize)
  if (n < rule.win + rule.lose) return gambleLose(player, game == 'daily' || game == 'bounty' || game == 'boss')
  gambleBad(player, rule.luck)
}

FTBQuestsEvents.customReward(event => {
  let game = GAMES[String(event.reward)]
  if (!game) return
  playGamble(event.player, game)
})
