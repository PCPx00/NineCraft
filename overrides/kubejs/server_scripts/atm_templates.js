// Nine Craft: crafting recipes for the Allthemodium upgrade smithing templates.
// Each tier consumes the template from the tier below, so they must be made in order.
// No machine-made parts: everything is mined, hand-crafted or dropped by mobs/bosses.
ServerEvents.recipes(event => {
  // Tier 1: Allthemodium (needs a Netherite Upgrade template)
  event.shaped('allthemodium:allthemodium_upgrade_smithing_template', [
    'ADA',
    'ETE',
    'ANA'
  ], {
    A: 'allthemodium:allthemodium_ingot',
    D: 'minecraft:diamond_block',
    E: 'minecraft:echo_shard',
    N: 'minecraft:netherite_ingot',
    T: 'minecraft:netherite_upgrade_smithing_template'
  }).id('ninecraft:allthemodium_upgrade_smithing_template')

  // Tier 2: Vibranium (needs an Allthemodium Upgrade template)
  event.shaped('allthemodium:vibranium_upgrade_smithing_template', [
    'VSV',
    'NTN',
    'VBV'
  ], {
    V: 'allthemodium:vibranium_ingot',
    S: 'minecraft:nether_star',
    N: 'minecraft:netherite_ingot',
    B: 'allthemodium:allthemodium_block',
    T: 'allthemodium:allthemodium_upgrade_smithing_template'
  }).id('ninecraft:vibranium_upgrade_smithing_template')

  // Tier 3: Unobtainium (needs a Vibranium Upgrade template)
  event.shaped('allthemodium:unobtainium_upgrade_smithing_template', [
    'UHU',
    'STS',
    'UBU'
  ], {
    U: 'allthemodium:unobtainium_ingot',
    H: 'minecraft:dragon_head',
    S: 'minecraft:shulker_shell',
    B: 'allthemodium:vibranium_block',
    T: 'allthemodium:vibranium_upgrade_smithing_template'
  }).id('ninecraft:unobtainium_upgrade_smithing_template')
})
