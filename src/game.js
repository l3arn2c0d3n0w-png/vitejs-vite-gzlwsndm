// First playable scene: the stone dungeon test room.
//
// ASSET LOCATIONS (original uploaded artwork, copied unchanged into public/):
//   public/Test room/Top-Down Pixel Art Stone Dungeon Room.png
//   public/MC/Daniel’s Four-Direction Pixel Sprite Sheet.png   (preferred sheet)
//   public/MC/sprites.png                                      (fallback sheet)
//
// The sprite-sheet layout and the wall rectangles below MUST be verified
// against the actual artwork; they are marked UNVERIFIED and are the only
// values that should need adjusting once the images are inspected.

const ROOM_URL = encodeURI(`${import.meta.env.BASE_URL}Test room/Top-Down Pixel Art Stone Dungeon Room.png`)
const SHEET_URLS = [
  encodeURI(`${import.meta.env.BASE_URL}MC/Daniel’s Four-Direction Pixel Sprite Sheet.png`),
  encodeURI(`${import.meta.env.BASE_URL}MC/sprites.png`),
]

// ── CONFIG ──────────────────────────────────────────────────────────────
const CONFIG = {
  // UNVERIFIED — read from the actual sheet once inspected.
  // rows: which sheet row draws each facing, top-to-bottom.
  // framesPerRow: columns per row. idleFrame: standing column.
  // walkSequence: column order played while walking (classic JRPG rhythm).
  // mirroredDirection: set to 'left' or 'right' if the sheet has only one
  //   horizontal row; null when both exist.
  sprite: {
    rows: { down: 0, left: 1, right: 2, up: 3 },
    framesPerRow: 3,
    idleFrame: 1,
    walkSequence: [0, 1, 2, 1],
    mirroredDirection: null,
  },

  // UNVERIFIED — trace the artwork's wall footprints in room-relative
  // coordinates (0..1 across the image). Daniel's feet are blocked by these.
  walls: {
    top: { x0: 0.0, y0: 0.0, x1: 1.0, y1: 0.42 },
    bottom: { x0: 0.0, y0: 0.93, x1: 1.0, y1: 1.0 },
    left: { x0: 0.0, y0: 0.0, x1: 0.06, y1: 1.0 },
    right: { x0: 0.94, y0: 0.0, x1: 1.0, y1: 1.0 },
  },

  // Foot hitbox size (room-relative) centered under Daniel.
  foot: { w: 0.035, h: 0.018 },

  // Character height as a fraction of the room's displayed height.
  heroHeight: 0.14,

  // Room-relative units per second; identical for straight and diagonal
  // (diagonal is normalized). One animation step per `frameStep` traveled.
  walkSpeed: 0.28,
  frameStep: 0.03,

  start: { x: 0.5, y: 0.68 },
}

const DIRECTIONS = ['down', 'left', 'right', 'up']
// ────────────────────────────────────────────────────────────────────────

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
  let sheetMissing = [...SHEET_URLS]
  let rect = { x: 0, y: 0, w: 0, h: 0 }
  let last = performance.now()

  function resize() {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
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

  function layout() {
    if (!roomImg) return
    const scale = Math.min(canvas.width / roomImg.width, canvas.height / roomImg.height)
    const w = roomImg.width * scale
    const h = roomImg.height * scale
    rect = { x: (canvas.width - w) / 2, y: (canvas.height - h) / 2, w, h }
  }

  function footRect(x, y) {
    const { w, h } = CONFIG.foot
    return { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 }
  }

  function blocked(x, y) {
    const f = footRect(x, y)
    for (const wall of Object.values(CONFIG.walls)) {
      if (rectsOverlap(f, wall)) return true
    }
    return x < 0 || x > 1 || y < 0 || y > 1
  }

  function update(dt) {
    let dx = 0
    let dy = 0
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1
    if (keys.has('d') || keys.has('arrowright')) dx += 1
    if (keys.has('w') || keys.has('arrowup')) dy -= 1
    if (keys.has('s') || keys.has('arrowdown')) dy += 1

    hero.moving = dx !== 0 || dy !== 0
    if (!hero.moving) return

    if (Math.abs(dx) >= Math.abs(dy)) hero.dir = dx < 0 ? 'left' : 'right'
    else hero.dir = dy < 0 ? 'up' : 'down'

    const len = Math.hypot(dx, dy)
    const step = (CONFIG.walkSpeed * dt) / len
    const nx = hero.x + dx * step
    const ny = hero.y + dy * step
    const prevX = hero.x
    const prevY = hero.y

    // Per-axis resolution: sliding along walls, no corner slip-through,
    // no jitter while held against a wall.
    if (!blocked(nx, hero.y)) hero.x = nx
    if (!blocked(hero.x, ny)) hero.y = ny

    // Animation advances with actual distance traveled, so feet never
    // slide when movement is stopped by a wall.
    hero.distance += Math.hypot(hero.x - prevX, hero.y - prevY)
  }

  function frameIndex() {
    if (!hero.moving) return CONFIG.sprite.idleFrame
    const seq = CONFIG.sprite.walkSequence
    const idx = Math.floor(hero.distance / CONFIG.frameStep) % seq.length
    return seq[idx]
  }

  function draw() {
    ctx.fillStyle = '#0d0908'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    if (!roomImg) return

    ctx.imageSmoothingEnabled = false
    ctx.drawImage(roomImg, rect.x, rect.y, rect.w, rect.h)

    if (heroImg) {
      const sp = CONFIG.sprite
      const fw = heroImg.width / sp.framesPerRow
      const fh = heroImg.height / DIRECTIONS.length
      const scale = (rect.h * CONFIG.heroHeight) / fh
      let row = sp.rows[hero.dir]
      let flip = false
      if (sp.mirroredDirection && hero.dir === sp.mirroredDirection) {
        row = sp.rows[sp.mirroredDirection === 'left' ? 'right' : 'left']
        flip = true
      }
      const frame = frameIndex()
      const dw = fw * scale
      const dh = fh * scale
      // Anchor: feet centered on the hero position so feet stay aligned.
      const dx = rect.x + hero.x * rect.w - dw / 2
      const dy = rect.y + hero.y * rect.h - dh
      if (flip) {
        ctx.save()
        ctx.translate(dx + dw, dy)
        ctx.scale(-1, 1)
        ctx.drawImage(heroImg, frame * fw, row * fh, fw, fh, 0, 0, dw, dh)
        ctx.restore()
      } else {
        ctx.drawImage(heroImg, frame * fw, row * fh, fw, fh, dx, dy, dw, dh)
      }
    }

    ctx.font = '10px "Silkscreen", monospace'
    ctx.fillStyle = 'rgba(239,220,180,.5)'
    ctx.fillText('WASD / ARROWS TO MOVE', 16, canvas.height - 16)

    const missing = []
    if (!heroImg && sheetMissing.length) missing.push(...sheetMissing)
    if (!roomImg) missing.unshift(ROOM_URL)
    if (missing.length) drawBanner(missing)
  }

  function drawBanner(missing) {
    const lines = ['MISSING ARTWORK — ADD THE ORIGINAL UPLOADED FILES TO public/']
    for (const m of missing) lines.push(m)
    ctx.font = '12px "Silkscreen", monospace'
    const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 48
    const bh = lines.length * 22 + 28
    const bx = (canvas.width - bw) / 2
    const by = 24
    ctx.fillStyle = 'rgba(18,10,8,.85)'
    ctx.fillRect(bx, by, bw, bh)
    ctx.strokeStyle = 'rgba(168,88,74,.6)'
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1)
    ctx.textAlign = 'center'
    lines.forEach((l, i) => {
      ctx.fillStyle = i === 0 ? '#a8584a' : '#efdcb4'
      ctx.fillText(l, canvas.width / 2, by + 30 + i * 22)
    })
    ctx.textAlign = 'left'
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    update(dt)
    layout()
    draw()
    requestAnimationFrame(loop)
  }

  loadImage(ROOM_URL).then((room) => {
    roomImg = room
    layout()
  })
  ;(async () => {
    for (const url of SHEET_URLS) {
      const sheet = await loadImage(url)
      if (sheet) {
        heroImg = sheet
        sheetMissing = []
        return
      }
    }
  })()
  requestAnimationFrame(loop)
}
