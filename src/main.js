import './style.css'
import { launchGame } from './game.js'
import titleBackground from '../title-screen-stackblitz/assets/title-bg.png'

let started = false

function startNewGame() {
  if (started) return
  started = true
  const screen = document.querySelector('.title-screen')
  screen.classList.add('leaving')
  window.setTimeout(() => {
    launchGame()
    screen.classList.add('gone')
  }, 1400)
}

// Ashes of the Crown — title screen. New Game starts the first playable scene.
document.querySelector('#app').innerHTML = `
  <main class="title-screen" aria-label="Ashes of the Crown title screen">
    <img class="background-art pixelated" src="${titleBackground}" alt="" />
    <div class="shade-bottom" aria-hidden="true"></div>
    <div class="shade-left" aria-hidden="true"></div>
    <div class="embers" aria-hidden="true"></div>
    <div class="vignette" aria-hidden="true"></div>

    <div class="layout">
      <header class="era rise" style="--delay: .3s">
        <p>THE BORDER MARCH, YEAR 412</p>
      </header>

      <section class="title-and-menu" aria-label="Title and menu">
        <h1 class="logo rise" style="--delay: .6s">
          <span class="logo-ashes">Ashes</span>
          <span class="logo-of">of the</span>
          <span class="logo-crown">Crown</span>
        </h1>
        <div class="divider rise" style="--delay: .9s"></div>
        <p class="tagline rise" style="--delay: 1.1s">
          The war has not reached Greymoor yet. Only its soldiers have.
        </p>

        <nav class="menu rise" aria-label="Main menu" style="--delay: 1.4s">
          <div class="menu-item selected" id="menu-new-game" role="button" tabindex="0" aria-current="true">
            <span class="sword" aria-hidden="true">
              <svg width="20" height="10" viewBox="0 0 20 10" shape-rendering="crispEdges">
                <rect x="0" y="4" width="3" height="2" fill="#6b2925"/>
                <rect x="3" y="2" width="2" height="6" fill="#b8925a"/>
                <rect x="5" y="4" width="12" height="2" fill="#d8d2c4"/>
                <rect x="5" y="4" width="12" height="1" fill="#f1ece0"/>
                <rect x="17" y="4" width="2" height="1" fill="#d8d2c4"/>
              </svg>
            </span>
            <span class="menu-label">New Game</span>
          </div>
          <div class="menu-item disabled" aria-disabled="true">
            <span class="sword sword-hidden" aria-hidden="true"></span>
            <span>
              <span class="menu-label">Continue</span>
              <span class="menu-hint">NO CHRONICLE RECORDED</span>
            </span>
          </div>
          <div class="menu-item">
            <span class="sword sword-hidden" aria-hidden="true"></span>
            <span class="menu-label">Settings</span>
          </div>
        </nav>
      </section>

      <footer class="footer rise" style="--delay: 1.8s">
        <span>ARROWS / ENTER TO CHOOSE</span>
        <span class="press-enter">PRESS ENTER</span>
        <span>WORKING TITLE</span>
      </footer>
    </div>
  </main>
`

// Decorative embers; New Game is now clickable and Enter-activated.
document.querySelector('#menu-new-game').addEventListener('click', startNewGame)
window.addEventListener('keydown', (e) => {
  if (started) return
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    startNewGame()
  }
})

const emberLayer = document.querySelector('.embers')
for (let i = 0; i < 6; i += 1) {
  const ember = document.createElement('span')
  ember.className = 'ember'
  ember.style.left = `${(i * 37 + 11) % 100}%`
  ember.style.animationDelay = `${(i * 1.7) % 12}s`
  ember.style.animationDuration = `${11 + (i % 5) * 2.3}s`
  ember.style.opacity = `${0.4 + (i % 3) * 0.2}`
  emberLayer.append(ember)
}
