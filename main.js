const $ = selector => document.querySelector(selector)

const catalog = [
  { id: 'calathea', name: 'Calathea plant', price: 309, alt: 'Variegated Calathea in a speckled pot' },
  { id: 'desk', name: 'Desk plant', price: 359, alt: 'Green desk plant in a round ivory pot' },
  { id: 'snake', name: 'Calathea ai plant', price: 399, alt: 'Upright striped leaves in a white pot' },
  { id: 'cactus', name: 'Cal 874 plant', price: 259, alt: 'Column cactus in a terracotta pot' },
  { id: 'monstera', name: 'Show plant', price: 759, alt: 'Monstera in a black pot on a wooden stand' },
  { id: 'palm', name: 'Calat O2 plant', price: 659, alt: 'Broad green leaves in a tall ivory planter' },
]
const promotions = [
  { ...catalog[1], id: 'desk-large', name: 'For Small Desk Ai Plant', price: 599, image: 'desk' },
  { id: 'aloe', name: 'For Small Desk Ai Plant', price: 599, alt: 'Aloe in a mint green pot' },
]
const plants = [...catalog, ...promotions]
const product = id => plants.find(item => item.id === id)
const photo = item => `./images/${item.image || item.id}.webp`
const price = amount => `Rs. ${amount.toLocaleString('en-IN')}/-`
const addButton = item => `
  <button class="button add" data-add="${item.id}" aria-label="Add ${item.name} to bag">
    <img src="./images/bag.png" width="30" height="30" alt="">
  </button>`

$('.promotions').innerHTML = promotions.map(item => `
  <article class="promotion glass" id="${item.id}">
    <img class="plant" src="${photo(item)}" width="601" height="732" loading="lazy" alt="${item.alt}">
    <div>
      <h3>${item.name}</h3>
      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua</p>
      <strong>${price(item.price)}</strong>
      <div class="actions">
        <button class="button" data-buy="${item.id}">Buy Now</button>
        ${addButton(item)}
      </div>
    </div>
  </article>`).join('')

$('.products').innerHTML = catalog.map(item => `
  <article class="card product" id="${item.id}">
    <img class="plant" src="${photo(item)}" alt="${item.alt}" width="377" height="459" loading="lazy">
    <h3>${item.name}</h3>
    <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit</p>
    <div class="actions"><span>${price(item.price)}</span>${addButton(item)}</div>
  </article>`).join('')

const reviews = [['Maln Josi', 'mahin'], ['Alina Thakur', 'athar'], ['Max Makvana', 'falak']]
$('.reviews').innerHTML = reviews.map(([name, avatar]) => `
  <figure>
    <figcaption>
      <img class="portrait" src="./images/${avatar}.webp" width="71" height="71" loading="lazy" alt="">
      <div>${name}<img class="stars" src="./images/stars.svg" width="98" height="15" alt="4.5 out of 5 stars"></div>
    </figcaption>
    <blockquote>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam,</blockquote>
  </figure>`).join('')

function carousel(root, items, update) {
  let index = 0
  const dots = root.querySelector('.dots')
  const image = root.querySelector('.plant')
  function show(position) {
    index = (position + items.length) % items.length
    const item = items[index]
    image.src = photo(item)
    image.alt = item.alt
    update(item, index)
    dots.dataset.index = index
    Array.from(dots.children).forEach((button, i) => {
      button.setAttribute('aria-pressed', i === index)
    })
  }
  items.forEach((item, i) => {
    const button = document.createElement('button')
    button.setAttribute('aria-label', `Slide ${i + 1}: ${item.name}`)
    button.onclick = () => show(i)
    dots.append(button)
  })
  const arrows = root.querySelectorAll('.arrow')
  arrows[arrows.length - 1].onclick = () => show(index + 1)
  if (arrows.length > 1) arrows[0].onclick = () => show(index - 1)
  show(0)
}

carousel($('.featured'), catalog.slice(0, 3), item => {
  $('.featured h2').textContent = item.name
  $('.featured [data-buy]').dataset.buy = item.id
})
carousel($('#best'), ['monstera', 'palm', 'snake', 'calathea'].map(product), (item, index) => {
  $('#current').textContent = String(index + 1).padStart(2, '0')
  $('.collection a').href = '#' + item.id
})

// Only the contents of the bag persist between visits.
const bag = new Map()
try {
  for (const [id, quantity] of Object.entries(JSON.parse(localStorage.getItem('planto-bag') || '{}'))) {
    if (product(id) && Number.isSafeInteger(quantity) && quantity > 0) bag.set(id, quantity)
  }
} catch { /* Private browsing may block storage. */ }

function updateCount() {
  const count = [...bag.values()].reduce((sum, n) => sum + n, 0)
  $('#count').hidden = !count
  $('#count').textContent = count
  $('[data-open="bag"]').setAttribute('aria-label', `Shopping bag, ${count} items`)
}
updateCount()

function changeQuantity(id, delta) {
  const quantity = (bag.get(id) || 0) + delta
  if (quantity < 1) bag.delete(id)
  else bag.set(id, quantity)
  try {
    localStorage.setItem('planto-bag', JSON.stringify(Object.fromEntries(bag)))
  } catch { /* Keep the bag usable for this page session. */ }
  updateCount()
}

const dialog = $('dialog')
const panel = $('#panel')
const thumbnail = item => `<img src="${photo(item)}" alt="${item.alt}" width="64" height="64">`

function renderBag() {
  let total = 0
  const rows = [...bag].map(([id, quantity]) => {
    const item = product(id)
    total += quantity * item.price
    return `<div class="item">
      ${thumbnail(item)}
      <div>${item.name}<br>${price(item.price * quantity)}</div>
      <div class="quantity">
        <button data-minus="${id}" aria-label="Decrease ${item.name} quantity">−</button>
        ${quantity}
        <button data-plus="${id}" aria-label="Increase ${item.name} quantity">+</button>
      </div>
    </div>`
  })
  panel.innerHTML = bag.size
    ? `${rows.join('')}<strong role="status">Total ${price(total)}</strong>`
    : '<p>Your shopping bag is empty.</p>'
  panel.innerHTML += '<a class="button" href="#catalog">Explore</a>'
}

function renderSearch(value) {
  const query = value.toLowerCase().trim()
  const matches = plants.filter(item => `${item.name} ${item.alt}`.toLowerCase().includes(query))
  $('#results').innerHTML = matches.map(item => `
    <a class="item" href="#${item.id}">${thumbnail(item)} ${item.name} · ${price(item.price)}</a>
  `).join('') || '<p>No plants found. Try “desk” or “cactus”.</p>'
}

function openPanel(name) {
  const titles = { bag: 'Shopping Bag', search: 'Search Plants', demo: 'Live Demo', privacy: 'Privacy' }
  $('#dialog-title').textContent = titles[name]
  if (name === 'bag') renderBag()
  if (name === 'search') {
    panel.innerHTML = `<input type="search" name="plant" aria-label="Search plants" autocomplete="off" placeholder="Try Calathea…">
      <div id="results" aria-live="polite"></div>`
    panel.querySelector('input').oninput = event => renderSearch(event.target.value)
    renderSearch('')
  }
  if (name === 'demo') {
    panel.innerHTML = `<div class="preview">
      <img class="plant" width="300" height="300" alt="">
      <h3 aria-live="polite"></h3>
      <div class="actions">
        <button class="arrow" aria-label="Previous plant">‹</button>
        <button class="button" data-buy>Buy Now</button>
        <button class="arrow" aria-label="Next plant">›</button>
      </div>
      <div class="dots"></div>
    </div>`
    carousel($('.preview'), catalog, item => {
      $('.preview h3').textContent = `${item.name} · ${price(item.price)}`
      $('.preview [data-buy]').dataset.buy = item.id
    })
  }
  if (name === 'privacy') {
    panel.innerHTML = '<p>This demo stores your shopping bag in this browser. Search and email entries stay on this page. No orders or newsletter sign-ups are sent.</p>'
  }
  if (!dialog.open) dialog.showModal()
  if (name === 'search') panel.querySelector('input').focus()
  else $('.close').focus()
}

let noticeTimer
document.addEventListener('click', event => {
  const target = event.target.closest('button, a')
  if (!target) return
  const { open, add, buy, plus, minus } = target.dataset
  if (target.matches('.close, dialog a')) dialog.close()
  if (open) openPanel(open)
  if (add || buy) {
    changeQuantity(add || buy, 1)
    if (buy) openPanel('bag')
    else {
      $('#notice').textContent = product(add).name + ' added to bag'
      clearTimeout(noticeTimer)
      noticeTimer = setTimeout(() => { $('#notice').textContent = '' }, 2300)
    }
  }
  if (plus || minus) {
    changeQuantity(plus || minus, plus ? 1 : -1)
    renderBag()
    const control = plus ? 'plus' : 'minus'
    const next = panel.querySelector(`[data-${control}="${plus || minus}"]`) || $('.close')
    next.focus()
  }
})

for (const toggle of document.querySelectorAll('button[aria-controls]')) {
  const menu = document.getElementById(toggle.getAttribute('aria-controls'))
  function expand(visible) {
    menu.hidden = !visible
    toggle.setAttribute('aria-expanded', visible)
  }
  document.addEventListener('click', event => expand(toggle.contains(event.target) && menu.hidden))
  document.addEventListener('focusin', event => {
    if (!toggle.contains(event.target) && !menu.contains(event.target)) expand(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) {
      expand(false)
      toggle.focus()
    }
  })
}

$('#updates').onsubmit = event => {
  event.preventDefault()
  $('#message').textContent = 'Demo only. Email updates are not connected yet.'
}
$('#email').oninput = () => { $('#message').textContent = '' }

for (const link of document.querySelectorAll('.social a')) {
  const url = new URL(link.href)
  url.searchParams.set(url.hostname.includes('facebook') ? 'u' : 'url', location.href.split('#')[0])
  link.href = url.href
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
}
