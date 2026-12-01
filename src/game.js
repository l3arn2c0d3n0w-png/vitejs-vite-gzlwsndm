// First playable scene: the starting room.
//
// Drop the two original artwork files into public/assets/ using these exact
// names and they are picked up automatically:
//   public/assets/room-start.png  — starting-room background
//   public/assets/hero-walk.png   — hero walk sheet, 3 frames per row,
//                                   rows top-to-bottom: down, left, right, up

const ROOM_URL = `${import.meta.env.BASE_URL}assets/room-start.png`
const HERO_URL = `${import.meta.env.BASE_URL}assets/hero-walk.png`

const SHEET_COLS = 3
const ROW = { down: 0, left: 1, right: 2, up: 3 }
const WALK_FPS = 8
const HERO_HEIGHT_RATIO = 0.14
const WALK_SPEED = 0.28
const FLOOR = { left: 0.08, right: 0.92, top: 0.45, bottom: 0.93 }
const START = { x: 0.5, y: 0.68 }

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = url
  })
}

export function launchGame() {
  const root = document.createElement('div')
  root.id = 'game-root'
  const canvas = document.createElement('canvas')
  root.append(canvas)
  document.body.append(root)
  const ctx = canvas.getContext('2d')

  const hero = {
    x: START.x,
    y: START.y,
    dir: ROW.down,
    moving: false,
    anim: 0,
  }
  const keys = new Set()
  let roomImg = null
  let heroImg = null
  let rect = { x: 0, y: 0, w: 0, h: 0 }
  let last = performance.now()

  function resize() {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  window.addEventListener('resize', resize)
  resize()

  function onKeyDown(e) {
    const key = e.key.toLowerCase()
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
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

  function update(dt) {
    let dx = 0
    let dy = 0
    if (keys.has('a') || keys.has('arrowleft')) dx -= 1
    if (keys.has('d') || keys.has('arrowright')) dx += 1
    if (keys.has('w') || keys.has('arrowup')) dy -= 1
    if (keys.has('s') || keys.has('arrowdown')) dy += 1

    hero.moving = dx !== 0 || dy !== 0
    if (hero.moving) {
      if (Math.abs(dx) >= Math.abs(dy)) hero.dir = dx < 0 ? ROW.left : ROW.right
      else hero.dir = dy < 0 ? ROW.up : ROW.down
      const len = Math.hypot(dx, dy)
      hero.x += (dx / len) * WALK_SPEED * dt
      hero.y += (dy / len) * WALK_SPEED * dt
      hero.x = Math.min(FLOOR.right, Math.max(FLOOR.left, hero.x))
      hero.y = Math.min(FLOOR.bottom, Math.max(FLOOR.top, hero.y))
      hero.anim += dt
    } else {
      hero.anim = 0
    }
  }

  function drawPlaceholderRoom() {
    ctx.fillStyle = '#1a120e'
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h)
    ctx.strokeStyle = 'rgba(216,137,74,.08)'
    ctx.lineWidth = 1
    const step = rect.w / 16
    for (let gx = rect.x; gx <= rect.x + rect.w; gx += step) {
      ctx.beginPath()
      ctx.moveTo(gx, rect.y)
      ctx.lineTo(gx, rect.y + rect.h)
      ctx.stroke()
    }
    for (let gy = rect.y; gy <= rect.y + rect.h; gy += step) {
      ctx.beginPath()
      ctx.moveTo(rect.x, gy)
      ctx.lineTo(rect.x + rect.w, gy)
      ctx.stroke()
    }
  }

  function drawBanner(missing) {
    const lines = ['MISSING ARTWORK — ADD THE ORIGINAL FILES TO public/assets/']
    for (const m of missing) lines.push(m)
    ctx.font = '12px "Silkscreen", monospace'
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width))
    const bw = widest + 48
    const bh = lines.length * 22 + 28
    const bx = (canvas.width - bw) / 2
    const by = 24
    ctx.fillStyle = 'rgba(18,10,8,.85)'
    ctx.fillRect(bx, by, bw, bh)
    ctx.strokeStyle = 'rgba(168,88,74,.6)'
    ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1)
    ctx.fillStyle = '#d8894a'
    ctx.textAlign = 'center'
    lines.forEach((l, i) => {
      ctx.fillStyle = i === 0 ? '#a8584a' : '#efdcb4'
      ctx.fillText(l, canvas.width / 2, by + 30 + i * 22)
    })
    ctx.textAlign = 'left'
  }

  function draw() {
    ctx.fillStyle = '#0d0908'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    if (!roomImg) return

    const missing = []
    if (roomImg) {
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(roomImg, rect.x, rect.y, rect.w, rect.h)
    } else {
      drawPlaceholderRoom()
      missing.push('assets/room-start.png (starting-room background)')
    }

    if (heroImg) {
      const fw = heroImg.width / SHEET_COLS
      const fh = heroImg.height / 4
      const scale = (rect.h * HERO_HEIGHT_RATIO) / fh
      const frame = hero.moving ? Math.floor(hero.anim * WALK_FPS) % SHEET_COLS : 1
      const dx = rect.x + hero.x * rect.w - (fw * scale) / 2
      const dy = rect.y + hero.y * rect.h - fh * scale
      ctx.drawImage(
        heroImg,
        frame * fw, hero.dir * fh, fw, fh,
        dx, dy, fw * scale, fh * scale
      )
    } else {
      missing.push('assets/hero-walk.png (main character sprite sheet)')
      ctx.fillStyle = 'rgba(239,220,180,.65)'
      const mx = rect.x + hero.x * rect.w
      const my = rect.y + hero.y * rect.h
      ctx.fillRect(mx - 3, my - 6, 6, 6)
    }

    ctx.font = '10px "Silkscreen", monospace'
    ctx.fillStyle = 'rgba(239,220,180,.5)'
    ctx.fillText('WASD / ARROWS TO MOVE', 16, canvas.height - 16)

    if (missing.length) drawBanner(missing)
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    update(dt)
    layout()
    draw()
    requestAnimationFrame(loop)
  }

  Promise.all([loadImage(ROOM_URL), loadImage(HERO_URL)]).then(([room, sheet]) => {
    roomImg = room
    heroImg = sheet
    layout()
  })
  layout()
  requestAnimationFrame(loop)
}
