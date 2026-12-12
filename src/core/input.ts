const KEYS: Record<string, 'up' | 'down' | 'left' | 'right' | 'act' | 'menu' | 'bag'> = {
  ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down',
  ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right',
  ' ': 'act', e: 'act', E: 'act', Enter: 'act', Escape: 'menu', m: 'menu', M: 'menu', b: 'bag', B: 'bag',
}
export type Btn = 'up' | 'down' | 'left' | 'right'

/** Keyboard + on-screen pad feed the same state, so PC and phone share one code path. */
export function createInput() {
  const held = new Set<string>()
  let act = false, menu = false, bag = false
  const onDown = (e: KeyboardEvent) => {
    const k = KEYS[e.key]
    if (!k || (e.target instanceof HTMLElement && /INPUT|TEXTAREA/.test(e.target.tagName))) return
    e.preventDefault()
    if (k === 'act') { if (!e.repeat) act = true } else if (k === 'menu') { if (!e.repeat) menu = true } else if (k === 'bag') { if (!e.repeat) bag = true } else held.add(k)
  }
  const onUp = (e: KeyboardEvent) => { const k = KEYS[e.key]; if (k) held.delete(k) }
  const clear = () => held.clear()
  return {
    attach: () => { addEventListener('keydown', onDown); addEventListener('keyup', onUp); addEventListener('blur', clear) },
    press: (b: Btn) => void held.add(b),
    release: (b: Btn) => void held.delete(b),
    pressAct: () => void (act = true),
    pressMenu: () => void (menu = true),
    dir: () => ({ x: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), y: (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0) }),
    takeAct: () => { const v = act; act = false; return v },
    pressBag: () => void (bag = true),
    takeBag: () => { const v = bag; bag = false; return v },
    takeMenu: () => { const v = menu; menu = false; return v },
    detach: () => { removeEventListener('keydown', onDown); removeEventListener('keyup', onUp); removeEventListener('blur', clear) },
  }
}
export type Input = ReturnType<typeof createInput>
