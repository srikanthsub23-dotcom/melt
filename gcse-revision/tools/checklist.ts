/** Writes reports/checklist-<pack>.html: every point beside its PDF page, to tick off by hand. */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { SpecPoint } from '../src/model/subject.ts'
import { loadPacks, reports } from './pack.ts'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const chem = (s: string) => esc(s).replace(/\b((?:[A-Z][a-z]?\d*)+)\b/g, (f) => (/^(Cl2|H2O|H2|O2|N2|NH3|CH4|C60)$/.test(f) ? f.replace(/\d+/g, '<sub>$&</sub>') : f))
  .replace('CnH2n+2', 'C<sub>n</sub>H<sub>2n+2</sub>').replace('CnH2n', 'C<sub>n</sub>H<sub>2n</sub>')
  .replace(/\bH\+/g, 'H<sup>+</sup>').replace(/\bOH-/g, 'OH<sup>−</sup>')
const id = (p: SpecPoint) => 'p-' + p.ref.replace(/[^\w]/g, '-')
const cls = (p: SpecPoint) =>
  [p.higher === 'all' ? 'h' : p.higher === 'part' ? 'hp' : '', p.separateOnly === 'all' ? 'c' : ''].filter(Boolean).join(' ')

for (const { folder, pack, points } of loadPacks()) {
  const content = points.filter((p) => p.kind === 'content')
  const row = (p: SpecPoint) => `<li id="${id(p)}" class="${cls(p)}">
<label><input type="checkbox" id="t-${id(p)}"><b>${p.ref}</b></label>
<div><h4>${esc(p.title === p.ref ? '' : p.title)}</h4><p>${chem(p.summary)}</p>${p.higherParts.map((h) => `<p class="part"><strong>Higher only:</strong> ${chem(h)}</p>`).join('')}
<p class="tags">${p.higher === 'all' ? '<span class="th">Higher only</span>' : ''}${p.separateOnly === 'all' ? '<span class="tc">Chemistry only</span>' : ''}<a href="${pack.specUrl}#page=${p.page}">PDF page ${p.page}</a></p></div></li>`

  const topic = (ref: string, title: string) => {
    const own = content.filter((p) => p.topicRef === ref)
    const sections = [...new Set(own.map((p) => p.section))]
    return `<section id="topic-${ref.replace('.', '-')}"><h2>${ref} ${esc(title)}</h2>${sections
      .map((s) => `${s ? `<h3>${esc(s)}</h3>` : ''}<ul>${own.filter((p) => p.section === s).map(row).join('')}</ul>`)
      .join('')}</section>`
  }
  const extra = (heading: string, kind: SpecPoint['kind'], note = '') =>
    `<section id="${kind}"><h2>${heading}</h2>${note && `<p class="note">${note}</p>`}<ul>${points.filter((p) => p.kind === kind).map(row).join('')}</ul></section>`

  const count = (f: (p: SpecPoint) => boolean) => content.filter(f).length
  const map = pack.papers.map((paper) => {
    const total = content.filter((p) => paper.topicRefs.includes(p.topicRef!)).length
    return `<div class="paper"><p><strong>${paper.name}</strong> ${total} points</p><div class="cols">${paper.topicRefs
      .map((t) => `<div><a class="tn" href="#topic-${t.replace('.', '-')}">${t}</a>${content.filter((p) => p.topicRef === t)
        .map((p) => `<a class="cell ${cls(p)}" data-for="${id(p)}" href="#${id(p)}" aria-label="${p.ref} ${esc(p.title)}">${p.ref.split('.').slice(2).join('.')}</a>`).join('')}</div>`)
      .join('')}</div></div>`
  }).join('')

  const html = `<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${pack.subject} spec checklist</title>
<meta name="claude:search" content="A tick-off checklist of every numbered point in the ${pack.board} GCSE ${pack.subject} ${pack.specCode} specification, with Higher tier and Chemistry only flags and a link to each PDF page. A tile map of all points sits at the top and fills in as points are ticked.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600;800&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0c1220);--ink:light-dark(#10162a,#eef1fa);--soft:light-dark(#525a72,#a9b2cc);--line:light-dark(#d5d9e6,#2b3550);--red:light-dark(#c4123f,#ff5a7d);--blue:light-dark(#0b56c4,#6aa8ff);--tile:light-dark(#e9ecf5,#1c2540);--on:light-dark(#fff,#0c1220)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:76px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Hanken Grotesk",system-ui,sans-serif;overflow-x:clip}
main,header{max-width:1100px;margin:auto;padding-inline:max(16px,3vw)}
header{padding-block:32px 20px}
h1{font-size:clamp(32px,6vw,52px);line-height:1.05;font-weight:800;margin:0 0 12px;letter-spacing:-.02em}
header>p{max-width:66ch;margin:0 0 12px}
a{color:var(--blue)}
:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.map{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:20px 32px;margin:24px 0 12px}
.paper p{margin:0 0 8px}
.cols{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px 6px;align-items:start}
.cols>div{display:grid;gap:4px}
.tn{font-weight:800;color:var(--ink);text-decoration:none;padding-block:4px}
.cell{display:grid;place-items:center;height:26px;font-size:13px;font-weight:600;color:var(--ink);text-decoration:none;background:var(--tile);border-bottom:5px solid var(--tile);font-variant-numeric:tabular-nums}
.cell.h,.cell.hp{border-bottom-color:var(--red)}.cell.c{border-bottom-color:var(--blue)}
.cell.h.c,.cell.hp.c{border-image:linear-gradient(90deg,var(--red) 50%,var(--blue) 50%) 1}
.cell.done{background:var(--ink);color:var(--bg)}
.key{color:var(--soft);font-size:15px}
.key i{display:inline-block;width:22px;height:6px;margin:0 6px 3px 0;vertical-align:middle}
.bar{position:sticky;top:0;z-index:2;background:var(--bg);border-block:1px solid var(--line)}
.bar>div{max-width:1100px;margin:auto;padding:8px max(16px,3vw);display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.bar button{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:0 14px;border:0;background:none;color:var(--ink);border-radius:4px;cursor:pointer}
.bar button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
.bar output{margin-left:auto;font-weight:800;font-variant-numeric:tabular-nums}
h2{font-size:28px;line-height:1.15;font-weight:800;margin:52px 0 4px}
h3{font-size:17px;font-weight:600;color:var(--soft);margin:24px 0 0}
ul{list-style:none;margin:0;padding:0}
li{display:grid;grid-template-columns:132px minmax(0,1fr);gap:4px 12px;padding:14px 0;border-bottom:1px solid var(--line)}
li:target{background:var(--tile)}
label{display:flex;gap:10px;align-items:start;min-height:44px;cursor:pointer;font-variant-numeric:tabular-nums}
input{width:22px;height:22px;margin:1px 0 0;accent-color:var(--ink);flex:none}
h4{font-size:17px;line-height:1.35;font-weight:800;margin:0}h4:empty{display:none}
li p{margin:2px 0 0;max-width:70ch}
.part strong{color:var(--red)}
.tags{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:15px;font-weight:600}
.th{color:var(--red)}.tc{color:var(--blue)}
.note{max-width:66ch;color:var(--soft);margin:6px 0 0}
[data-show=higher] li:not(.h,.hp),[data-show=chem] li:not(.c),[data-show=left] li.done{display:none}
main>p{margin:52px 0}
@media(max-width:560px){li{grid-template-columns:minmax(0,1fr)}label{min-height:32px;align-items:center}.bar button{padding:0 9px}}
</style></head><body>
<header><h1>${pack.board} ${pack.subject} ${pack.specCode} checklist</h1>
<p>Every numbered point in section 4 of the specification: ${content.length} points in ${pack.topics.length} topics. ${count((p) => p.higher === 'all')} are entirely Higher tier, ${count((p) => p.higher === 'part')} have a Higher part, and ${count((p) => p.separateOnly === 'all')} are Chemistry only. The practicals and skills follow at the end.</p>
<p>To check it, open the <a href="${pack.specUrl}">AQA PDF</a> (version ${pack.specVersion}) beside this page. Tick a point when its number, heading and flags match. The descriptions are our own plain wording, so they should agree in meaning, not word for word. Ticks are saved in this browser only.</p>
<div class="map">${map}</div>
<p class="key"><i style="background:var(--red)"></i>Higher only, all or part &emsp;<i style="background:var(--blue)"></i>Chemistry only &emsp;<i style="background:linear-gradient(90deg,var(--red) 50%,var(--blue) 50%)"></i>Both</p></header>
<div class="bar"><div><button data-f="all">All</button><button data-f="higher">Higher</button><button data-f="chem">Chemistry only</button><button data-f="left">Not ticked</button><output></output></div></div>
<main data-show="all">${pack.topics.map((t) => topic(t.ref, t.title)).join('')}
${extra('Required practicals', 'practical')}
${extra('4.11 Key ideas', 'key-ideas', 'AQA adds this short summary after topic 4.10. It repeats ideas from the ten topics, so it needs no separate cards.')}
${extra('Working scientifically', 'working-scientifically', 'Skills tested through every topic. In AQA’s codes, WS is working scientifically, MS is maths skills and AT is apparatus and techniques.')}
${extra('Maths skills', 'maths', 'AQA skips some letters on purpose.')}
${extra('Apparatus and techniques', 'apparatus', 'Practical skills. AQA says these are assessed on both papers.')}
</main>
<script>{
const KEY='spec-checklist-${folder}',main=document.querySelector('main'),out=document.querySelector('output')
let s={ticked:[],show:'all'}
try{s={...s,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const boxes=[...document.querySelectorAll('li input')],on=new Set(s.ticked)
const draw=()=>{for(const b of boxes){const li=b.closest('li');b.checked=on.has(li.id);li.classList.toggle('done',b.checked);document.querySelector('[data-for="'+li.id+'"]')?.classList.toggle('done',b.checked)}
out.textContent=boxes.filter(b=>b.checked).length+' of '+boxes.length+' ticked';main.dataset.show=s.show
for(const b of document.querySelectorAll('.bar button'))b.setAttribute('aria-pressed',b.dataset.f===s.show)
for(const e of document.querySelectorAll('main ul,main section')){e.hidden=false;const seen=[...e.querySelectorAll('li')].some(l=>getComputedStyle(l).display!=='none');e.hidden=!seen;if(e.tagName==='UL'&&e.previousElementSibling?.tagName==='H3')e.previousElementSibling.hidden=!seen}}
const save=()=>{s.ticked=[...on];try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}draw()}
for(const b of boxes)b.addEventListener('change',()=>{const id=b.closest('li').id;b.checked?on.add(id):on.delete(id);save()})
for(const b of document.querySelectorAll('.bar button'))b.addEventListener('click',()=>{s.show=b.dataset.f;save()})
for(const a of document.querySelectorAll('.cell,.tn'))a.addEventListener('click',()=>{if(s.show!=='all'){s.show='all';save()}})
draw()
}</script></body></html>`
  writeFileSync(join(reports, `checklist-${folder}.html`), html)
  console.log(`${folder}: checklist with ${points.length} points`)
}
