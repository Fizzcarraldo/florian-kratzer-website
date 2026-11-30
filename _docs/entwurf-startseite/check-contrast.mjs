// Dependency-free token contrast test. Run: node _docs/entwurf-startseite/check-contrast.mjs
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('./design-tokens.css',import.meta.url),'utf8');
const colors=Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{3,6})\s*;/gi)].map(m=>[m[1],m[2]]));
const pairs=[
  [
    "text-primary / paper",
    "text-primary",
    "paper",
    7
  ],
  [
    "text-secondary / paper",
    "text-secondary",
    "paper",
    7
  ],
  [
    "text-link / paper",
    "text-link",
    "paper",
    4.5
  ],
  [
    "text-accent / paper",
    "text-accent",
    "paper",
    4.5
  ],
  [
    "text-primary / draft",
    "text-primary",
    "draft",
    7
  ],
  [
    "text-secondary / draft",
    "text-secondary",
    "draft",
    7
  ],
  [
    "text-link / draft",
    "text-link",
    "draft",
    4.5
  ],
  [
    "text-accent / draft",
    "text-accent",
    "draft",
    4.5
  ],
  [
    "text-primary / matte",
    "text-primary",
    "matte",
    7
  ],
  [
    "text-secondary / matte",
    "text-secondary",
    "matte",
    7
  ],
  [
    "text-link / matte",
    "text-link",
    "matte",
    4.5
  ],
  [
    "text-accent / matte",
    "text-accent",
    "matte",
    4.5
  ],
  [
    "text-primary / surface-proof",
    "text-primary",
    "surface-proof",
    7
  ],
  [
    "text-secondary / surface-proof",
    "text-secondary",
    "surface-proof",
    7
  ],
  [
    "text-link / surface-proof",
    "text-link",
    "surface-proof",
    4.5
  ],
  [
    "text-accent / surface-proof",
    "text-accent",
    "surface-proof",
    4.5
  ],
  [
    "text-primary / surface-model",
    "text-primary",
    "surface-model",
    7
  ],
  [
    "text-secondary / surface-model",
    "text-secondary",
    "surface-model",
    7
  ],
  [
    "text-link / surface-model",
    "text-link",
    "surface-model",
    4.5
  ],
  [
    "text-accent / surface-model",
    "text-accent",
    "surface-model",
    4.5
  ],
  [
    "text-primary / paper-text-floor",
    "text-primary",
    "paper-text-floor",
    7
  ],
  [
    "text-secondary / paper-text-floor",
    "text-secondary",
    "paper-text-floor",
    7
  ],
  [
    "text-link / paper-text-floor",
    "text-link",
    "paper-text-floor",
    4.5
  ],
  [
    "text-accent / paper-text-floor",
    "text-accent",
    "paper-text-floor",
    4.5
  ],
  [
    "text-primary / draft-text-floor",
    "text-primary",
    "draft-text-floor",
    7
  ],
  [
    "text-secondary / draft-text-floor",
    "text-secondary",
    "draft-text-floor",
    7
  ],
  [
    "text-link / draft-text-floor",
    "text-link",
    "draft-text-floor",
    4.5
  ],
  [
    "text-accent / draft-text-floor",
    "text-accent",
    "draft-text-floor",
    4.5
  ],
  [
    "text-primary / matte-text-floor",
    "text-primary",
    "matte-text-floor",
    7
  ],
  [
    "text-secondary / matte-text-floor",
    "text-secondary",
    "matte-text-floor",
    7
  ],
  [
    "text-link / matte-text-floor",
    "text-link",
    "matte-text-floor",
    4.5
  ],
  [
    "text-accent / matte-text-floor",
    "text-accent",
    "matte-text-floor",
    4.5
  ],
  [
    "text-primary / white",
    "text-primary",
    "white",
    7
  ],
  [
    "text-secondary / white",
    "text-secondary",
    "white",
    7
  ],
  [
    "text-link / white",
    "text-link",
    "white",
    4.5
  ],
  [
    "text-accent / white",
    "text-accent",
    "white",
    4.5
  ],
  [
    "button text",
    "text-on-action",
    "petrol",
    4.5
  ],
  [
    "inverse text",
    "text-inverse",
    "surface-dark",
    7
  ],
  [
    "input boundary",
    "control-border",
    "white",
    3
  ],
  [
    "focus on paper",
    "focus-ring",
    "paper",
    3
  ],
  [
    "focus on white",
    "focus-ring",
    "white",
    3
  ],
  [
    "control text",
    "petrol",
    "surface-control",
    4.5
  ]
];
function luminance(hex){if(!hex)throw new Error('Undefined color token');let x=hex.slice(1);if(x.length===3)x=x.replace(/./g,a=>a+a);return [0,2,4].map(i=>parseInt(x.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)}
let failures=0;for(const [name,fg,bg,min] of pairs){const a=luminance(colors[fg]),b=luminance(colors[bg]),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);const ok=ratio>=min;console.log((ok?'PASS':'FAIL')+' '+name+': '+ratio.toFixed(2)+' >= '+min);if(!ok)failures++}if(failures)process.exitCode=1;console.log(pairs.length+' combinations, '+failures+' failures.');
