// Macacos do Pagando mico.
const COL=['#ff8a3c','#35c9c1','#ff6f9f','#9a7bff','#7fce4a','#ff5a4f','#4fa8ff','#e9b200'];
const HAT=[
'<path d="M34 20 52-10 68 18Q51 10 34 20Z" fill="#ff4b86"/><path d="m41 8 22 1-3-6-15-1z" fill="#ffe26b"/><circle cx="52" cy="-10" r="6" fill="#fff"/>',
'<path d="M20 26Q22-4 50-2T80 24Z" fill="#3b6cff"/><path d="M50 14Q88 8 98 26 74 20 50 26Z" fill="#234bc4"/>',
'<path d="M26 20 22-8 38 4 50-12 62 4 78-8 74 20Q50 10 26 20Z" fill="#ffc400" stroke="#c98a00" stroke-width="2"/><circle cx="50" cy="6" r="4" fill="#ff4b86"/>',
'<g fill="#fff"><circle cx="70" cy="4" r="8"/><circle cx="82" cy="12" r="8"/><circle cx="78" cy="25" r="8"/><circle cx="64" cy="25" r="8"/><circle cx="59" cy="12" r="8"/></g><circle cx="71" cy="15" r="7" fill="#ffc400"/>',
'<path d="M10 48Q10 4 50 4T90 48" fill="none" stroke="#2f0f45" stroke-width="8"/><rect x="0" y="40" width="18" height="28" rx="8" fill="#ff4b86"/><rect x="82" y="40" width="18" height="28" rx="8" fill="#ff4b86"/>',
'<path d="M50 10 26-6Q18 10 26 24ZM50 10 74-6Q82 10 74 24Z" fill="#35c9c1"/><circle cx="50" cy="10" r="7" fill="#188f89"/>',
'<path d="M18 28Q20-4 50-4T82 28Z" fill="#ff5a4f"/><rect x="14" y="18" width="72" height="13" rx="6.5" fill="#fff"/><circle cx="50" cy="-7" r="8" fill="#fff"/>',
'<path d="M16 32Q50 12 84 32L82 41Q50 22 18 41Z" fill="#ff4b86"/>'];
const EYE={
ok:'<circle cx="37" cy="46" r="6"/><circle cx="63" cy="46" r="6"/><g fill="#fff"><circle cx="39" cy="44" r="2.2"/><circle cx="65" cy="44" r="2.2"/></g>',
ha:'<path d="M29 48q8-11 16 0M55 48q8-11 16 0" fill="none" stroke="#2f0f45" stroke-width="5" stroke-linecap="round"/>',
oh:'<g fill="#fff"><circle cx="36" cy="44" r="11"/><circle cx="64" cy="44" r="11"/></g><circle cx="37" cy="45" r="4.5"/><circle cx="63" cy="45" r="4.5"/>',
hm:'<g fill="#fff"><circle cx="37" cy="46" r="9"/><circle cx="63" cy="46" r="9"/></g><circle cx="37" cy="48" r="4.5"/><circle cx="63" cy="48" r="4.5"/><path d="M26 40h22M52 40h22" stroke="#2f0f45" stroke-width="5" stroke-linecap="round"/>',
sp:'<path d="M20 37Q50 30 80 37 80 58 63 57 54 56 50 50 46 56 37 57 20 58 20 37Z"/><g fill="#fff"><ellipse cx="37" cy="46" rx="7" ry="5"/><ellipse cx="63" cy="46" rx="7" ry="5"/></g><circle cx="40" cy="46" r="3"/><circle cx="66" cy="46" r="3"/>'};
const MOU={ok:'<path d="M38 68q12 11 24 0" fill="none" stroke="#2f0f45" stroke-width="4" stroke-linecap="round"/>',
ha:'<path d="M34 64h32q-2 19-16 19T34 64Z"/><path d="M41 78q9-8 18 0-4 5-9 5t-9-5Z" fill="#ff4b86"/>',
oh:'<ellipse cx="50" cy="73" rx="8" ry="10"/>',hm:'<path d="M39 72h22" stroke="#2f0f45" stroke-width="4" stroke-linecap="round"/>',
sp:'<path d="M40 71q12 6 20-4" fill="none" stroke="#2f0f45" stroke-width="4" stroke-linecap="round"/>'};
let uid=0;
function ape(c=0,mood='ok',hat=(c+3*(c>>3))%8){const id='k'+uid++,f=COL[c%8];return `<svg viewBox="-4 -20 108 112" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="37"/></clipPath></defs><g fill="${f}"><circle cx="13" cy="52" r="15"/><circle cx="87" cy="52" r="15"/></g><g fill="#ffe3c2"><circle cx="13" cy="52" r="8"/><circle cx="87" cy="52" r="8"/></g><circle cx="50" cy="50" r="37" fill="${f}"/><g clip-path="url(#${id})"><path d="M80 5Q92 60 40 92L100 95V0Z" fill="#2f0f45" opacity=".16"/></g><g fill="#ffe3c2"><circle cx="37" cy="45" r="15"/><circle cx="63" cy="45" r="15"/><ellipse cx="50" cy="68" rx="27" ry="18"/></g><g fill="#2f0f45">${EYE[mood]}<path d="M46 58h2M52 58h2" stroke="#2f0f45" stroke-width="3" stroke-linecap="round"/>${MOU[mood]}</g>${hat<0?'':HAT[hat%8]}</svg>`}
