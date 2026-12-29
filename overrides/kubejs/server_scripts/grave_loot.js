// Nine Craft: gear in Corail Tombstone's abandoned graves stops at iron.
// Goes with only_vanilla_for_equipment = true in config/tombstone-common.toml.

ServerEvents.tags('item', event => {
  event.remove('tombstone:lootable/vanilla_armor', [
    'minecraft:diamond_helmet', 'minecraft:diamond_chestplate', 'minecraft:diamond_leggings', 'minecraft:diamond_boots',
    'minecraft:netherite_helmet', 'minecraft:netherite_chestplate', 'minecraft:netherite_leggings', 'minecraft:netherite_boots'
  ])
  event.remove('tombstone:lootable/vanilla_tool', [
    'minecraft:diamond_pickaxe', 'minecraft:diamond_axe', 'minecraft:diamond_shovel', 'minecraft:diamond_hoe',
    'minecraft:netherite_pickaxe', 'minecraft:netherite_axe', 'minecraft:netherite_shovel', 'minecraft:netherite_hoe'
  ])
  event.remove('tombstone:lootable/vanilla_weapon', [
    'minecraft:diamond_sword', 'minecraft:diamond_axe', 'minecraft:netherite_sword', 'minecraft:netherite_axe',
    'minecraft:mace', 'minecraft:trident'
  ])
})
