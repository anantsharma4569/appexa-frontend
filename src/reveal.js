// v-reveal: fade a block in the first time it scrolls into view, and run any
// [data-count] numbers inside it up from zero. Honours reduced-motion.
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function countUp(node) {
  const to = parseInt(node.dataset.count, 10) || 0
  if (still) {
    node.textContent = to
    return
  }
  let start = null
  const step = (ts) => {
    if (start === null) start = ts
    const k = Math.min((ts - start) / 900, 1)
    node.textContent = Math.round(to * (1 - (1 - k) ** 3))
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

const reveal = (node) => {
  node.classList.add('in')
  node.querySelectorAll('[data-count]').forEach(countUp)
}

const observer =
  'IntersectionObserver' in window && !still
    ? new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            reveal(entry.target)
            observer.unobserve(entry.target)
          }
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
      )
    : null

export const vReveal = {
  mounted(el) {
    el.classList.add('rv')
    if (observer) observer.observe(el)
    else reveal(el)
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}
