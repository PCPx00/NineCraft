// Nine Craft: hides mod notices that would otherwise show every time you join a world.
const hiddenNotices = [
  '[Warning] Ender IO is in alpha'
]

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ClientChatReceivedEvent$System', event => {
  let text = String(event.getMessage().getString())
  for (let i = 0; i < hiddenNotices.length; i++) {
    if (text.startsWith(hiddenNotices[i])) {
      event.setCanceled(true)
      return
    }
  }
})
