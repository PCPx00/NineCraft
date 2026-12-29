// Nine Craft: Relics & Artifacts prints "ASHEN IDOL EVENT" to the log every time anything dies.
// Its listener is switched off here and the idol's effect is done below without the message.

const $IdolBus = Java.loadClass('net.neoforged.neoforge.common.NeoForge')
const $IdolDeath = Java.loadClass('net.neoforged.neoforge.event.entity.living.LivingDeathEvent')
const $IdolPlayer = Java.loadClass('net.minecraft.world.entity.player.Player')
const $IdolStack = Java.loadClass('net.minecraft.world.item.ItemStack')
const $IdolItems = Java.loadClass('net.minecraft.world.item.Items')
const idolLoaded = Platform.isLoaded('relics_artifacts')
const $IdolCode = idolLoaded ? Java.loadClass('net.xsoras.relicsartifacts.procedures.AshenIdolProcedure') : null
const $IdolItem = idolLoaded ? Java.loadClass('net.xsoras.relicsartifacts.item.AshenIdolItem') : null

StartupEvents.postInit(event => {
  if (idolLoaded) $IdolBus.EVENT_BUS.unregister($IdolCode)
})

NativeEvents.onEvent($IdolDeath, event => {
  if (!idolLoaded) return
  let mob = event.getEntity()
  if (mob.level.isClientSide()) return
  let killer = event.getSource().getActual()
  if (!(killer instanceof $IdolPlayer) || !mob.isOnFire()) return
  let bag = killer.getInventory()
  for (let i = 0; i < bag.getContainerSize(); i++) {
    if (bag.getItem(i).getItem() instanceof $IdolItem) {
      mob.spawnAtLocation(new $IdolStack($IdolItems.COAL))
      mob.spawnAtLocation(new $IdolStack($IdolItems.CHARCOAL))
      return
    }
  }
})
