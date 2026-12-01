// First playable scene: the stone dungeon test room.

const ROOM_URL = encodeURI(`${import.meta.env.BASE_URL}Test room/Top-Down Pixel Art Stone Dungeon Room.png`)
const SHEET_URL = `${import.meta.env.BASE_URL}MC/sprites.png`

const CONFIG = {
  sprite: {
    framesPerRow: 7,
    rows: { down: 0, left: 1, right: 2, up: 3 },
    idleFrame: 0,
    walkSequence: [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1],
  },
  collision: {
    // These boundaries follow the visible floor inside the 1536×1024 room.
    walls: [
      { x0: 0.000, y0: 0.000, x1: 1.000, y1: 0.165 },
      { x0: 0.000, y0: 0.765, x1: 1.000, y1: 1.000 },
      { x0: 0.000, y0: 0.165, x1: 0.039, y1: 0.765 },
      { x0: 0.961, y0: 0.165, x1: 1.000, y1: 0.765 },
      { x0: 0.245, y0: 0.165, x1: 0.291, y1: 0.195 },
      { x0: 0.585, y0: 0.165, x1: 0.630, y1: 0.195 },
      { x0: 0.248, y0: 0.742, x1: 0.295, y1: 0.765 },
      { x0: 0.580, y0: 0.742, x1: 0.627, y1: 0.765 },
      { x0: 0.000, y0: 0.365, x1: 0.052, y1: 0.420 },
      { x0: 0.948, y0: 0.365, x1: 1.000, y1: 0.420 },
    ],
    foot: { w: 0.026, h: 0.022 },
  },
  heroHeight: 0.18,
  walkSpeed: 0.28,
  frameStep: 0.030,
  start: { x: 0.500, y: 0.515 },
}

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

function rectsOverlap(a, b) {
  return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0
}

export function launchGame() {
  const root = document.createElement('div')
  root.id = 'game-root'
  const canvas = document.createElement('canvas')
  root.append(canvas)
  document.body.append(root)
  const ctx = canvas.getContext('2d')

  const hero = {
    x: CONFIG.start.x,
    y: CONFIG.start.y,
    dir: 'down',
    moving: false,
    distance: 0,
  }
  const keys = new Set()
  let roomImg = null
  let heroImg = null
  let rect = { x: 0, y: 0, w: 0, h: 0 }
  let last = performance.now()

  function resize() {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    layout()
  }

  function layout() {
    if (!roomImg) return
    const scale = Math.min(canvas.width / roomImg.width, canvas.height / roomImg.height)
    const w = roomImg.width * scale
    const h = roomImg.height * scale
    rect = { x: (canvas.width - w) / 2, y: (canvas.height - h) / 2, w, h }
  }

  window.addEventListener('resize', resize)
  resize()

  const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']
  function onKeyDown(e) {
    const key = e.key.toLowerCase()
    if (MOVE_KEYS.includes(key)) {
      e.preventDefault()
      keys.add(key)
    }
  }
  function onKeyUp(e) {
    keys.delete(e.key.toLowerCase())
  }
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)

  function footRect(x, y) {
    const { w, h } = CONFIG.collision.foot
    return { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 }
  }

  function blocked(x, y) {
    const foot = footRect(x, y)
    return CONFIG.collision.walls.some((wall) => rectsOverlap(foot, wall))
  }

  function update(dt) {
    let inputX = 0
    let inputY = 0
    if (keys.has('a') || keys.has('arrowleft')) inputX -= 1
    if (keys.has('d') || keys.has('arrowright')) inputX += 1
    if (keys.has('w') || keys.has('arrowup')) inputY -= 1
    if (keys.has('s') || keys.has('arrowdown')) inputY += 1

    if (inputX === 0 && inputY === 0) {
      hero.moving = false
      return
    }

    const length = Math.hypot(inputX, inputY)
    const step = (CONFIG.walkSpeed * dt) / length
    const nextX = hero.x + inputX * step
    const nextY = hero.y + inputY * step
    const previousX = hero.x
    const previousY = hero.y

    // Resolve axes separately so diagonal movement slides naturally along walls.
    if (!blocked(nextX, hero.y)) hero.x = nextX
    if (!blocked(hero.x, nextY)) hero.y = nextY

    const movedX = hero.x - previousX
    const movedY = hero.y - previousY
    const movedDistance = Math.hypot(movedX, movedY)
    hero.moving = movedDistance > 0
    if (!hero.moving) return

    hero.distance += movedDistance
    if (Math.abs(movedX) >= Math.abs(movedY)) hero.dir = movedX < 0 ? 'left' : 'right'
    else hero.dir = movedY < 0 ? 'up' : 'down'
  }

  function frameIndex() {
    if (!hero.moving) return CONFIG.sprite.idleFrame
    const sequence = CONFIG.sprite.walkSequence
    return sequence[Math.floor(hero.distance / CONFIG.frameStep) % sequence.length]
  }

  function drawMissing(message) {
    ctx.fillStyle = '#0d0908'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.font = '12px "Silkscreen", monospace'
    const lines = ['MISSING ORIGINAL ARTWORK', message]
    const width = Math.max(...lines.map((line) => ctx.measureText(line).width)) + 48
    const height = 76
    const x = (canvas.width - width) / 2
    const y = (canvas.height - height) / 2
    ctx.fillStyle = 'rgba(18,10,8,.92)'
    ctx.fillRect(x, y, width, height)
    ctx.strokeStyle = 'rgba(168,88,74,.7)'
    ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#a8584a'
    ctx.fillText(lines[0], canvas.width / 2, y + 28)
    ctx.fillStyle = '#efdcb4'
    ctx.fillText(lines[1], canvas.width / 2, y + 52)
    ctx.textAlign = 'left'
  }

  function draw() {
    if (!roomImg) {
      drawMissing('Test room/Top-Down Pixel Art Stone Dungeon Room.png')
      return
    }
    if (!heroImg) {
      drawMissing('MC/sprites.png')
      return
    }

    ctx.fillStyle = '#0d0908'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(roomImg, rect.x, rect.y, rect.w, rect.h)

    const frames = CONFIG.sprite
    const frameWidth = heroImg.width / frames.framesPerRow
    const frameHeight = heroImg.height / 4
    const scale = (rect.h * CONFIG.heroHeight) / frameHeight
    const drawWidth = frameWidth * scale
    const drawHeight = frameHeight * scale
    const drawX = rect.x + hero.x * rect.w - drawWidth / 2
    const drawY = rect.y + hero.y * rect.h - drawHeight
    const row = frames.rows[hero.dir]
    const frame = frameIndex()

    ctx.drawImage(
      heroImg,
      frame * frameWidth, row * frameHeight, frameWidth, frameHeight,
      drawX, drawY, drawWidth, drawHeight,
    )

    ctx.font = '10px "Silkscreen", monospace'
    ctx.fillStyle = 'rgba(239,220,180,.5)'
    ctx.fillText('WASD / ARROWS TO MOVE', 16, canvas.height - 16)
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    update(dt)
    draw()
    requestAnimationFrame(loop)
  }

  Promise.all([loadImage(ROOM_URL), loadImage(SHEET_URL)]).then(([room, sheet]) => {
    roomImg = room
    heroImg = sheet
    layout()
  })
  requestAnimationFrame(loop)
}
