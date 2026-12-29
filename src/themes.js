// SPDX-License-Identifier: MIT
// Primary is used with dark text. The paler companion colour is for readings
// on the dark instrument panel. Both need to stay legible over sunny roads.
export const colours={
  lagoon:{label:['Lagoon','라군'],primary:'#79e5cb',ink:'#0b2326',detail:'#ffe1a8',panel:'#0c2229'},
  ember:{label:['Persimmon','홍시'],primary:'#ff9668',ink:'#301810',detail:'#ffdb9d',panel:'#291e20'},
  iris:{label:['Iris','아이리스'],primary:'#c5b4ff',ink:'#20183b',detail:'#ffcfdf',panel:'#201d33'},
  glacier:{label:['Glacier','빙하'],primary:'#95d3ff',ink:'#0c2137',detail:'#c7efe5',panel:'#112537'}
}
export const palettes=Object.keys(colours)
export const palette=id=>palettes.includes(id)?id:'lagoon'

export function applyTheme(id,root=document.documentElement){
  const key=palette(id),swatch=colours[key]
  root.setAttribute('data-theme',key)
  for(const k of ['primary','ink','detail','panel'])root.style.setProperty('--'+k,swatch[k])
  return key
}
