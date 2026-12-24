// 학기 좌표와 지도를 같은 비율로 확대한다.
function campusMap(active=-1){
 const pins=[[100,114],[247,96],[128,242],[231,316],[374,218],[520,207],[426,390],[565,346]];
 const obj=(id,x,y,s=1)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
 const house=(x,y,h,w,c)=>`<g transform="translate(${x} ${y})"><path fill="#d9dda5" d="M-${w} 0l${w} 20 60 -27 -45 -17Z"/>
 <path fill="#fff" d="M-${w} 0v-${h}L0 -${h-19}V19Z"/><path fill="#a6b9dc" d="M0 19v-${h}l30 -15v${h}Z"/>
 ${Array.from({length:Math.floor(h/14)},(_,i)=>`<path stroke="#5077b3" stroke-width="6" stroke-dasharray="5 3" d="M-${w-4} -${i*13+7}l${w-8} 15"/><path stroke="#5a75a2" stroke-width="6" stroke-dasharray="5 3" d="M4 ${11-i*13}l23 -12"/>`).join('')}
 <path fill="${c}" d="M-${w} -${h}l30 -15 ${w} 19 -30 15Z"/><path fill="#fff" opacity=".35" d="M-${w-6} -${h}l24 -12 ${w-11} 14 -24 12Z"/><path fill="${c}" d="M-${w} -${h}l${w} 19 30 -15v5l-30 15 -${w} -19Z"/></g>`;
 return `<div class="map"><svg aria-hidden="true" viewBox="0 0 660 452" width="100%">
 <defs>
 <pattern id="tile" width="84" height="48" patternUnits="userSpaceOnUse"><rect width="84" height="48" fill="#fcfdec"/><path fill="#f6f8e6" stroke="#edf2d6" stroke-width=".6" d="M0 24L42 0 84 24 42 48Z"/></pattern>
 <path id="road" d="M12 66L100 114 177 57 292 122 83 216 177 272 231 240 286 270 202 332 231 348 435 239 389 209 464 166 560 222 338 352 446 412 565 346 599 365 644 334"/>
 <g id="pine"><ellipse cx="5" rx="10" ry="4" fill="#bac58c" opacity=".6"/><path stroke="#9f6839" stroke-width="3" d="M0 0v-13"/><path fill="#30bf55" d="M-10 -8L0 -41 10 -8Q0 -1 -10 -8"/><path fill="#0e9146" d="M0 -41L10 -8Q6 -5 0 -5Z"/></g>
 <g id="gate"><path d="M-26 12v-64l53 -30v66" stroke="#aaa4ff" stroke-width="11" fill="none"/><path d="M-31 12v-67l54 -30" stroke="#d7d5ff" stroke-width="8" fill="none"/><path d="M-41 -39L-9 -80 36 -82 12 -55Z" fill="#8887ed"/><text x="-20" y="-60" transform="skewY(-20)" fill="white" font-size="12" font-weight="900">HSU</text></g>
 <g id="bench"><path fill="#995336" d="M-15 -4v-14l30 -15v14z"/><path fill="#f78336" d="M-15 -4l30 -15 8 4 -31 16z"/><path stroke="#57516e" stroke-width="3" d="M-9 0v5m27 -20v5"/></g>
 <g id="flag"><path stroke="#4d587b" stroke-width="3" d="M0 0v-38"/><path fill="#ffbd00" d="M0 -38l21 8 -21 9Z"/></g>
 </defs>
 <path fill="url(#tile)" d="M0 0h660v452H0z"/>
 <path fill="#dceed1" d="M0 283l131 75 -131 76zM444 75l126 -75h90v115l-70 42z"/>
 <g fill="none" stroke-linejoin="miter"><use href="#road" stroke="#c6c88d" stroke-width="26"/><use href="#road" stroke="#34343d" stroke-width="22"/><use href="#road" stroke="#ffdf52" stroke-width="2.5" stroke-dasharray="13 3"/></g>
 ${obj('gate',36,79,.82)}
 <g transform="translate(264 52)"><path fill="#71809a" d="M-11 8v-49h22V8L0 13Z"/><path fill="#a7b9c5" d="M-11 8v-49L0 -35v48Z"/><path fill="#334362" d="M-15 -38L0 -66 14 -38 0 -30Z"/><circle cy="-23" r="8" fill="white"/><path stroke="#364261" d="M0 -29v6l4 1"/></g>
 <path fill="#6ed652" d="M22 278l49 -29 99 58 -51 33Z"/><ellipse cx="98" cy="303" rx="34" ry="19" fill="#ceff92"/><ellipse cx="98" cy="303" rx="29" ry="15" fill="#4cc7fa"/><path stroke="white" fill="none" stroke-width="2" d="M98 305q-6 -30 -12 -12m12 12q6 -30 12 -12m-12 12v-26"/>
 <g transform="translate(524 281)"><path fill="#f98944" d="M-7 41l81 -47v16L-7 58Z"/><path fill="#dddfff" d="M-73 3l66 38v17l-66 -38Z"/><path fill="#48c9e0" d="M-73 3l81 -47L74 -6 -7 41Z"/><g transform="matrix(.78 -.45 .78 .45 -57 3)" fill="#58bc46" stroke="white" stroke-width="2"><rect width="84" height="64"/><circle cx="42" cy="32" r="11"/><path d="M42 0v64M0 17h14v30H0m84 0H70V17h14" fill="none"/></g></g>
 ${house(520,77,48,40,'#859bef')+house(587,114,68,45,'#ff8559')+house(633,133,41,31,'#4eabef')+house(93,398,38,43,'#f8a54d')+house(140,421,61,39,'#b09ded')}
 ${[[76,53],[92,65],[122,55],[151,33],[39,279],[64,268],[63,300],[120,281],[146,301],[180,218],[204,199],[220,207],[284,165],[305,153],[327,139],[175,368],[202,389],[264,409],[310,390],[458,107],[476,98],[494,111],[596,247],[611,259],[624,232],[605,163],[506,423],[526,411],[540,427]].map(([x,y],i)=>obj('pine',x,y,.6+i%4*.17)).join('')}
 ${obj('bench',106,57)+obj('bench',51,267)+obj('bench',317,173)+obj('flag',208,96)+obj('flag',179,273)+obj('flag',345,347)+obj('gate',631,349,.85)}
 <path d="M603 338l33 -17 23 10 -34 18z" fill="#1c1c35"/><path d="M617 341v13q8 9 29 -6v-10" fill="#272742"/>
 </svg>${pins.map(([x,y],i)=>`<button class="pin ${active===i?'lit':''}" data-a="pin" data-v="${i}" style="left:${x/6.6}%;top:${y/4.52}%">${terms[i].replace(' ','<br>')}</button>`).join('')}</div>`
}
