// Nine Craft: the sigils behind the quests turn slowly, like gears.
// Neighbors turn opposite ways, and the big faint ones turn at half speed.
// This only changes what is on screen. The quest files are not touched.
const SIGIL_SPEED = 6 // degrees per second, so one full turn takes a minute

let SigilFile = null
let sigilChapter = null
let sigils = []
let sigilTime = 0
let sigilsBroken = false

function findSigils(chapter) {
  let found = []
  chapter.getImages().forEach(img => {
    if (String(img.getImage()).indexOf('quests/sigils/') < 0) return
    let big = img.getAlpha() < 100
    let way = found.length % 2 == 0 ? 1 : -1
    found.push({ img: img, speed: way * (big ? SIGIL_SPEED / 2 : SIGIL_SPEED) })
  })
  return found
}

function turnSigils(list, seconds) {
  list.forEach(s => {
    let angle = s.img.getRotation() + s.speed * seconds
    if (angle > 180) angle -= 360
    if (angle < -180) angle += 360
    s.img.setRotation(angle)
  })
}

ClientEvents.tick(event => {
  if (sigilsBroken) return
  try {
    if (SigilFile === null) SigilFile = Java.loadClass('dev.ftb.mods.ftbquests.client.ClientQuestFile')
    if (!SigilFile.exists()) return
    let screen = SigilFile.getInstance().getQuestScreen()
    if (!screen.isPresent()) return
    let chapter = screen.get().getSelectedChapter()
    if (!chapter.isPresent()) return
    if (chapter.get() !== sigilChapter) {
      sigilChapter = chapter.get()
      sigils = findSigils(sigilChapter)
    }
    let now = Date.now()
    turnSigils(sigils, Math.min((now - sigilTime) / 1000, 0.2))
    sigilTime = now
  } catch (error) {
    sigilsBroken = true
    console.error('Spinning sigils switched off: ' + error)
  }
})
