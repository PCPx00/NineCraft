// Nine Craft: the quest book starts with every chapter group closed.
// Runs once each time the quest book is loaded. Opening a group keeps it open until you leave the world.
let QuestFile = null
let closedFor = null

ClientEvents.tick(event => {
  if (QuestFile === null) QuestFile = Java.loadClass('dev.ftb.mods.ftbquests.client.ClientQuestFile')
  if (!QuestFile.exists()) {
    closedFor = null
    return
  }

  const file = QuestFile.getInstance()
  if (file === closedFor) return
  closedFor = file

  file.forAllChapterGroups(group => {
    if (!group.isDefaultGroup() && !group.isGuiCollapsed()) group.toggleCollapsed()
  })
})
