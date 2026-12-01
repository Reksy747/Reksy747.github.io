import { test, expect } from 'bun:test'
import { compile } from 'sass'
import { join } from 'node:path'

// The assignment view shares one page and one stylesheet bundle with the portfolio and the terminal.
// Every rule it ships must therefore be scoped to .discret, or it would restyle the rest of the site.
const css = compile(join(import.meta.dir, '../../src/styles/discret.scss'), { style: 'expanded' }).css.replace(/\/\*[\s\S]*?\*\//g, '')

// the text before each "{" is a selector list, an at-rule, or a keyframe step
const preludes = [...css.matchAll(/(?:^|[};{])\s*([^{};]+)\{/g)].map((m) => m[1].trim())
const isKeyframeStep = (p) => /^(from|to|\d+(\.\d+)?%)(\s*,\s*(from|to|\d+(\.\d+)?%))*$/.test(p)
const selectorLists = preludes.filter((p) => !p.startsWith('@') && !isKeyframeStep(p))

test('discret.scss produces rules', () => {
  expect(selectorLists.length).toBeGreaterThan(20)
})

test('every selector in discret.scss is scoped to .discret', () => {
  const leaks = selectorLists.flatMap((list) => list.split(',').map((s) => s.trim())).filter((s) => !(s.startsWith('.discret') || s === 'body:has(.discret)'))
  expect(leaks).toEqual([])
})
