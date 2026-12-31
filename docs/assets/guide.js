document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('#menu-button')
  const nav = document.querySelector('#site-nav')
  if (!menu || !nav) return
  function closeMenu() {
    if (nav.classList.contains('nav-open')) menu.click()
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('nav-open')) {
      closeMenu()
      menu.focus()
    }
  })
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) && !menu.contains(event.target)) closeMenu()
  })
  document.querySelector('#search-input')?.addEventListener('focus', closeMenu)
  const article = document.querySelector('main')
  if (!article || article.querySelector('.intro')) return
  const headings = [...article.querySelectorAll('h2[id]')]
  if (headings.length < 2) return
  const outline = document.createElement('nav')
  outline.className = 'outline'
  outline.setAttribute('aria-label', 'On this page')
  outline.innerHTML = '<div class="group">On this page</div>'
  const links = headings.map(heading => {
    const link = document.createElement('a')
    link.href = '#' + heading.id
    link.textContent = heading.textContent.trim()
    outline.append(link)
    return link
  })
  article.after(outline)
  function update() {
    const current = Math.max(0, headings.findLastIndex(h => h.getBoundingClientRect().top <= 125))
    links.forEach((link,i) => link.classList.toggle('current', i === current))
  }
  update()
  window.addEventListener('scroll', update, { passive: true })
})
