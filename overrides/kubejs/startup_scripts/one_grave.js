// Nine Craft: one grave per death.
// Corail Tombstone stays in the pack for its enchantments, and GraveStone makes the grave.
// Tombstone takes the drops at LOW priority and GraveStone at LOWEST, so the drops are
// put aside before Tombstone looks and handed back just before GraveStone looks.
// Soulbound items are already saved by Tombstone (HIGH priority) before this runs.

const $DropsEvent = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingDropsEvent')
const $RespawnEvent = Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerEvent$PlayerRespawnEvent')
const $DropPriority = Java.loadClass('net.neoforged.bus.api.EventPriority')
const $DropPlayer = Java.loadClass('net.minecraft.server.level.ServerPlayer')
const $DropList = Java.loadClass('java.util.ArrayList')
const $DropMap = Java.loadClass('java.util.HashMap')

const heldDrops = new $DropMap()

function holdDrops(event) {
  let player = event.getEntity()
  if (!(player instanceof $DropPlayer)) return
  let drops = event.getDrops()
  if (drops.isEmpty()) return

  let id = String(player.getGameProfile().getId())
  let list = heldDrops.get(id)
  if (list == null) {
    list = new $DropList()
    heldDrops.put(id, list)
  }
  let all = new $DropList(drops)
  for (let i = 0; i < all.size(); i++) {
    let item = all.get(i)
    // Tombstone also adds items that were already lying nearby. They stay on the
    // ground, or they would be both in the grave and on the ground.
    if (item != null && !item.isAddedToLevel()) list.add(item)
  }
  drops.clear()
}

NativeEvents.onEvent($DropPriority.NORMAL, $DropsEvent, event => holdDrops(event))
NativeEvents.onEvent($DropPriority.LOW, $DropsEvent, event => holdDrops(event))

NativeEvents.onEvent($DropPriority.LOWEST, $DropsEvent, event => {
  let player = event.getEntity()
  if (!(player instanceof $DropPlayer)) return
  let list = heldDrops.remove(String(player.getGameProfile().getId()))
  if (list != null) event.getDrops().addAll(list)
})

// Safety net: if another mod cancelled the drops in between, give them back on respawn.
NativeEvents.onEvent($RespawnEvent, event => {
  let player = event.getEntity()
  let list = heldDrops.remove(String(player.getGameProfile().getId()))
  if (list == null) return
  for (let i = 0; i < list.size(); i++) {
    player.getInventory().placeItemBackInInventory(list.get(i).getItem())
  }
})

// Tombstone deletes GraveStone's obituary on respawn. Move it to the new player first,
// so everyone can still find their grave.
NativeEvents.onEvent($DropPriority.HIGHEST, 'net.neoforged.neoforge.event.entity.player.PlayerEvent$Clone', event => {
  if (!event.isWasDeath()) return
  let oldInventory = event.getOriginal().getInventory()
  let newInventory = event.getEntity().getInventory()
  for (let i = 0; i < oldInventory.getContainerSize(); i++) {
    let stack = oldInventory.getItem(i)
    if (stack.isEmpty() || String(stack.getItem()) != 'gravestone:obituary') continue
    let copy = stack.copy()
    stack.setCount(0)
    newInventory.add(copy)
  }
})
