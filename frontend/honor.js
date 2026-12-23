'use strict'
const Honor=(()=>{
 const {on,b,bar,sel,menu,fig,detail,pref,sum,samples,mode,monday,units,work,date}=Iron
 const ranks=['Comum','Incomum','Rara','Épica','Lendária','Mítica','Secreta'],titles=['Iniciante','Aprendiz','Discípulo','Forjado','Guerreiro','Veterano','Cavaleiro','Executor','Colosso','Titã','Lenda do Ferro','Imortal'],steps=[1,3,6,10,16,23,31,41,54,70,85,100]
 const threshold=l=>Math.round(30*(l-1)+3.3*(l-1)**2)
 const cats=['Primeiros passos','Regularidade','Força','Resistência','Recordes','Volume','Exercícios','Especialização','Cardio','Corrida','Caminhada','Exploração','Comunidade','Evolução','Retomadas','Dedicação','Segredos','Estações']
 // Esculturas em relevo. Cada família usa seu próprio desenho, com moldura e gravação individuais.
 const motifs=[
 'M50 16L70 53Q83 81 50 85Q13 78 29 50L38 38L38 58Q51 53 50 16Z M50 55Q40 70 50 78Q62 71 50 55Z',
 'M27 23H73L65 39L54 50L65 61L73 77H27L35 61L46 50L35 39Z M37 31H63L50 45Z M38 70L50 56L62 70Z',
 'M18 39H24V29H33V46H67V29H76V39H82V61H76V71H67V54H33V71H24V61H18Z M28 35V65M72 35V65',
 'M50 15L78 33V60L50 85L22 60V33Z M50 25L30 38L50 70L70 38Z M39 39H61L50 57Z',
 'M46 60L44 30L50 15L56 30L54 60L70 55L66 68L54 65V77L50 84L46 77V65L34 68L30 55Z M50 31V55',
 'M17 33H83L69 47L59 50V61L71 70V74H29V70L41 61V50L27 46Z M29 39H70L62 44H37Z',
 'M50 15L58 27V44H69L65 37L82 40L77 60L59 77L50 84L41 77L23 60L18 40L35 37L31 44H42V27Z M50 34L46 59L50 70L54 59Z',
 'M50 22L68 30L75 45L69 72L56 82V53L66 48L51 46L50 62L49 46L34 48L44 53V82L31 72L25 45L32 30Z M35 33L50 28L65 33L50 38Z',
 'M20 54H32L42 31L54 66L62 45H80L64 75L50 84L29 70Z M20 45Q15 17 42 24L50 32L59 24Q82 17 81 37H59L54 46L43 16L29 45Z',
 'M17 34L46 45L83 24L69 48L47 55L73 52L57 67H41L55 72L37 81L29 53Z M38 51L70 36L56 47Z',
 'M31 26L46 24L51 49L72 56L79 69L71 75H24L23 65L31 50Z M28 65H72V70H28Z M34 34L45 32M35 40L46 38M36 46L47 44',
 'M50 12L58 39L83 50L58 60L50 88L41 61L17 50L41 39Z M50 28V50H32Z M50 72V50H68Z',
 'M24 33L40 23L59 43L49 49L39 38L30 45L42 58L35 67L17 51Z M76 67L60 77L41 57L51 51L61 62L70 55L58 42L65 33L83 49Z',
 'M23 70L50 20L77 70L50 57Z M39 56L50 34L61 56L50 49Z M32 77L50 65L68 77L50 73Z',
 'M50 84L35 62L18 50L35 49L16 27L42 38L50 17L58 38L84 27L65 49L82 50L65 62Z M50 42L42 53L50 71L58 53Z',
 'M28 80V32L35 21L43 32V40L50 16L57 40V32L65 21L72 32V80H56V59L50 51L44 59V80Z M33 42H38V68H33Z M62 42H67V68H62Z',
 'M15 50Q50 8 85 50Q50 92 15 50Z M31 50A19 19 0 1 0 69 50A19 19 0 1 0 31 50 M50 34L58 50L50 66L42 50Z',
 'M50 13L55 31L69 21L66 38L84 37L70 51L82 65L65 63L68 80L53 70L49 88L44 70L30 79L34 63L17 64L29 50L16 36L34 37L30 22L45 31Z M50 32L35 50L50 68L65 50Z'
 ]
 const gems=['#ababab','#b8ccca','#88c9f1','#b390eb','#edc070','#ff3049','#aeacbb']
 // A gravação no centro identifica a peça, mesmo sem cor ou o número de série.
 const runes=[
  'M40 52L48 60 62 41','M50 38V62M40 49H60M44 43L50 37 56 43',
  'M38 58L46 43 51 51 56 40 63 58Z','M40 41L60 59M60 41L40 59M48 50L50 45 52 50 50 55Z',
  'M38 42L45 51 50 40 55 51 62 42 59 57H41Z M43 61H57',
  'M42 42H58L47 51H56L43 63 47 55H40Z','M38 48L50 38 62 48 50 62Z M44 48L50 53 56 48',
  'M42 39L50 44 58 39V51L50 61 42 51Z','M41 59V44L50 38 59 44V59M46 59V48L50 45 54 48V59',
  'M38 51H45L49 40 53 60 57 49H62','M43 42Q59 35 59 50Q59 63 44 58L54 50Z',
  'M50 38V61M40 51Q50 68 60 51M44 44H56','M39 43L50 48 61 43 52 55 50 62 48 55Z',
  'M41 59V48H48V41H58M52 37L59 41 55 48','M39 49H61M42 45V53M46 41V57M54 41V57M58 45V53',
  'M42 42L58 58M40 48L48 40M52 60L60 52','M44 38L56 50 44 62 49 50Z',
  'M38 50L50 39 62 50 50 61Z M50 44V56 M44 50H56'
 ]
 // Relevos por região, comunidade e estações. Coordenadas no centro dos escudos.
 const engravings={
  7:[
   'M38 52Q40 39 50 40Q60 39 62 52L54 48 50 51 46 48Z M44 55L50 59 56 55',
   'M39 41L50 45 61 41 59 55 50 61 41 55Z M50 45V60 M42 49L50 52 58 49',
   'M39 44V51L50 59 61 51V44 M40 45L50 51 60 45 M44 60H56',
   'M50 38L61 49 50 47 39 49Z M43 51L50 61 57 51 50 54Z',
   'M40 58Q34 42 48 39V49L40 58Z M60 58Q66 42 52 39V49L60 58Z M50 54V62',
   'M39 43Q50 51 61 43L57 53 50 59 43 53Z M50 39V48 M46 48L50 54 54 48',
   'M39 57Q51 63 59 53L55 43 58 39H51L49 43 52 50Q46 46 39 52Z M41 54L46 51',
   'M50 62V39M42 46L50 38 58 46 M40 42V52L50 59 60 52V42',
   'M44 39L53 48 48 53 39 44Z M56 61L47 52 52 47 61 56Z M52 39L58 45 M42 55L48 61',
   'M40 42L43 55 48 60 46 42 M50 39V55 M55 41L53 60 58 55 61 42',
   'M39 52L46 45 48 39 50 44 52 39 54 45 61 52 54 51 50 61 46 51Z',
   'M49 59L45 54 40 52 43 50 38 45 48 48Z M51 59L55 54 60 52 57 50 62 45 52 48Z M45 42L50 39 55 42',
   'M39 49L46 41 53 49 46 57Z M47 49L54 41 61 49 54 57Z M50 56V61',
   'M46 39L42 45 46 56 43 61 M54 39L58 45 54 56 57 61 M50 40V60 M47 45H53 M47 51H53 M48 57H52',
   'M40 41L50 38 60 41 57 56 50 61 43 56Z M50 39V60 M41 46H59 M42 52H58',
   'M39 42L47 47 40 49 47 54 43 58 M61 42L53 47 60 49 53 54 57 58 M50 39V60',
   'M50 42Q39 36 39 53L44 59 50 55 56 59 61 53Q61 36 50 42Z M50 43V55',
   'M39 43L45 39 48 45 46 60 41 54Z M61 43L55 39 52 45 54 60 59 54Z M44 45L45 52 M56 45L55 52',
   'M45 39Q35 47 45 60L48 51Z M55 39Q65 47 55 60L52 51Z M50 40V46',
   'M38 49H47L42 44 M47 49L42 54 M62 49H53L58 44 M53 49L58 54 M50 38V44 M50 54V61',
   'M46 49H38L43 44 M38 49L43 54 M54 49H62L57 44 M62 49L57 54 M50 39L47 44 50 60 53 44Z',
   'M44 39Q35 46 44 54L46 61 48 47Z M56 39Q65 46 56 54L54 61 52 47Z'
  ],
  12:[
   'M40 41L50 38 60 41 58 54 50 61 42 54Z M46 54V45H55 M46 49H52',
   'M39 58L42 49 56 39 61 44 47 56Z M42 49L47 56 M52 43L57 48 M51 60H61',
   'M39 41H61V55H52L45 61V55H39Z M44 48H45 M50 48H51 M56 48H57',
   'M47 44Q37 43 41 54Q48 62 54 51 M46 49Q53 36 59 44Q64 54 53 55',
   'M50 60L40 50Q35 36 50 44Q65 36 60 50Z M40 50H46L49 46 52 53 55 49H60',
   'M40 43V58L50 49 60 58V43L50 49Z M44 39H56 M46 60H54',
   'M44 40H56L55 51 50 55 45 51Z M44 43H39Q39 51 45 51 M56 43H61Q61 51 55 51 M50 55V60 M44 60H56',
   'M39 41H46L50 44 54 41H61V57H54L50 60 46 57H39Z M50 44V60 M42 48H46 M54 48H58'
  ],
  17:[
   'M44 50A6 6 0 1 0 56 50A6 6 0 1 0 44 50 M50 38V41 M50 59V62 M38 50H41 M59 50H62 M41 41L44 44 M56 56L59 59 M59 41L56 44 M41 59L44 56',
   'M42 56Q37 40 61 39Q60 58 46 57Z M39 61L56 44 M48 52V46 M48 52H54',
   'M50 38V62 M40 44L60 56 M40 56L60 44 M46 41L50 45 54 41 M46 59L50 55 54 59 M40 49L45 47 44 42 M60 51L55 53 56 58',
   'M50 61V50 M50 56Q39 57 39 48Q47 47 50 56 M50 53Q62 54 61 45Q52 45 50 53 M50 48L45 44 50 38 55 44Z'
  ]
 }
 const jewels={
  10:'M39 40H48L50 43L52 40H61V59H52L50 61L48 59H39Z M44 46H47M44 50H47M53 46H57M53 50H57M50 43V61',
  11:'M40 59L45 53 46 44 58 38 62 42 55 54 47 55 40 59Z M46 44L55 54M37 62H60',
  115:'M39 44H61M43 39V49M57 39V49M39 57H61M43 52V62M57 52V62M47 48L53 52',
  116:'M38 58L45 45 50 52 57 39 63 58Z M40 61H61M55 43L59 45',
  310:'M38 50H43L47 42 53 58 57 50H62M43 60H57',
  311:'M50 38C38 38 36 49 43 56L50 62 57 56C64 49 62 38 50 38Z M40 50H45L49 44 53 55 56 50H60',
  312:'M37 52L44 46 49 53 55 41 62 49M37 58H63 M50 38V42',
  409:'M40 52L46 58 61 41M39 42H50M39 46H47',
  410:'M39 59H62M42 55V48M49 55V44M56 55V39M52 42L56 38 60 42',
  411:'M39 61L43 52 51 44 55 39 61 45 56 50 48 57Z M43 52L48 57M53 42L58 47',
  722:'M39 41L50 38 61 41V53L50 62 39 53Z M42 47H58M45 42V55M55 42V55M50 39V59',
  723:'M39 43L50 38 61 43 58 57 50 62 42 57Z M50 43L56 49 50 57 44 49Z M39 43L44 49M61 43L56 49',
  814:'M40 55A5 5 0 1 0 50 55A5 5 0 1 0 40 55M53 55A5 5 0 1 0 63 55A5 5 0 1 0 53 55M45 55L51 44 58 55H45L49 42H54',
  815:'M38 50A12 12 0 1 0 62 50A12 12 0 1 0 38 50M50 38V62M38 50H62M42 42L58 58M42 58L58 42',
  816:'M39 59L44 41H56L61 59M50 40V46M50 49V54M50 57V62M39 55H61',
  817:'M39 58L45 42 50 48 55 39 62 58M43 58L47 51M53 50L58 58M39 62H62',
  1309:'M39 44H61V60H39Z M44 39V47M56 39V47M43 53L47 57 56 48',
  1310:'M39 60L45 54 50 58 59 45 62 39 56 40 51 46 46 45 41 53Z M48 51L55 55',
  1511:'M39 40H61V61H39Z M44 38V45M56 38V45M39 47H61M44 52H48M52 52H56M44 57H48M52 57H56',
  1512:'M38 60V48L43 43 48 48 50 39 52 48 57 43 62 48V60Z M42 56H58M47 60V55M53 60V55',

  811:'M39 50A11 11 0 1 0 61 50A11 11 0 1 0 39 50 M39 50H61 M50 39V61 M42 42L58 58 M58 42L42 58',
  812:'M47 38H53V42L58 41 61 46 58 50 61 54 58 59 53 58V62H47V58L42 59 39 54 42 50 39 46 42 41 47 42Z M45 50A5 5 0 1 0 55 50A5 5 0 1 0 45 50',
  813:'M46 49Q34 43 43 39Q49 37 55 46L51 53 M54 52Q66 57 57 61Q51 63 45 54L49 47 M45 44L55 56',
  1109:'M50 37L53 46 63 50 53 54 50 63 47 54 37 50 47 46Z M44 44L56 56 M44 56L56 44',
  1306:'M39 55L45 49 49 53 60 41 M53 41H60V48 M41 60H59',
  1307:'M41 56V44L46 40 50 44 54 40 59 44V56L54 60 50 56 46 60Z M46 50H54 M50 46V54',
  1308:'M39 48L50 39 61 48 50 60Z M39 48H61 M46 48L50 60 54 48 50 39Z',
  114:'M40 44H60V59H40Z M45 39V47 M55 39V47 M45 52L49 56 56 49'
 }
 // Cantoneiras pareadas. As asas, arcos e armas mudam a silhueta, não só a cor.
 const fittings=[
  'M29 25L2 0L7 23L19 33L3 26L11 42L23 45L7 44L21 58L30 53Z M9 13L22 27L12 22Z',
  'M16 67L8 57V28L4 25L9 22L14 1L19 22L25 23L21 29L23 68Z M13 48V32Q16 22 18 32V48Z',
  'M10 73L3 58L4 39L12 34L4 21L19 8L16 27L24 38L15 45L18 55L28 65L23 73Z M9 50L12 42L14 52L11 57Z',
  'M9 28L1 5L20 20L23 30L39 40L35 45L20 33L14 37L11 32Z M5 67L27 46L19 68L26 78L18 77L6 88L9 73Z',
  'M9 65L2 52L10 32L9 24L17 34L14 43L22 35L24 53L19 63L24 76Z M8 54L15 48L14 60Z',
  'M24 24L4 13L9 27L2 22L9 43L18 52L16 42L21 47L19 36L30 33Z M25 71L8 63L15 75L10 74L23 84L32 79Z',
  'M15 12L22 24L15 37L17 75L10 83L11 37L3 21L10 25Z M10 29L15 23L15 31Z',
  'M21 68L11 53L7 34L4 9L12 24L20 27L25 42L17 39L21 50L29 56Z M12 31L16 35L14 38Z',
  'M27 12L16 31L15 21L5 33L10 10L17 18Z M13 74L3 69L14 63L21 47L25 60L21 75L28 74L19 86Z',
  'M23 19L11 3L3 23L8 43L16 49L12 36L18 42L18 31Z M13 14L14 25L9 21Z M21 57L6 56L11 67L28 81L20 65L26 68Z'
 ]
 const familyTrim=[4,1,2,7,3,1,6,0,4,5,8,3,9,2,4,1,9,0]
 function trim(cat,v,r,steel,color){
  const edge=fittings[(familyTrim[cat]+v)%fittings.length]
  return '<g fill="'+steel+'" stroke="#0f1014" fill-rule="evenodd" stroke-width="1.35">'+[0,1].map(j=>'<g transform="'+(j?'translate(100 0)scale(-1 1)':'')+'"><path d="'+edge+'"/>'+(r>=2?'<path d="M9 51L14 46L20 51L14 56Z" fill="'+color+'"/><path d="M16 51L14 49L12 51Z" fill="white"/>':'')+'</g>').join('')+'</g>'
 }
 function seal(n,k,v,color){
  const path=jewels[n]||engravings[k]?.[v]||runes[(n*7+k)%runes.length],count=3+Math.floor(v/6)%6
  let tips=Array.from({length:2*count},(_,j)=>{let a=Math.PI*j/count,r=j%2?12:17;return (50+Math.sin(a)*r).toFixed(1)+','+(50-Math.cos(a)*r).toFixed(1)}).join(' ')
  return `<g transform="translate(5 8)scale(.9)"><polygon points="${tips}" fill="#151419" stroke="${color}" stroke-width="1"/><path d="${path}" fill="none" stroke="${color}" stroke-width="${jewels[n]?1.85:engravings[k]?2.15:3}" stroke-linecap="round" stroke-linejoin="round"/></g>`
 }
 function badge(id,rank=0,hide=false){
  let n=hide?16:Math.max(0,Number(id.slice(1))||0),cat=hide?16:Math.floor(n/100),v=n%100,r=hide?0:rank,metal=r===4?'#d4a04f':r===5?'#787986':r===0?'#929398':'#c2c8d3',accent=gems[rank],k='f'+uid(),a=36+v%6
  let frame=['M50 3L90 20V49Q85 82 50 97Q15 82 10 49V20Z','M50 3L85 16L96 51L80 84L50 97L20 84L4 51L15 16Z','M50 2L79 17L95 16L91 70L50 98L9 70L5 16L21 17Z','M50 3L64 11L84 13L91 34L97 50L88 70L74 88L50 97L26 88L12 70L3 50L9 34L16 13L36 11Z'][v%4]
  let arc=(count,shape)=>Array.from({length:count},(_,i)=>`<g transform="rotate(${360*i/count} 50 50)">${shape}</g>`).join('')
  let steel='url(#'+k+')'
  return `<svg class="medal r${rank}" aria-hidden="true" viewBox="-6 -6 112 112"><defs><linearGradient id="${k}" x1=".2" x2=".85" y1="0" y2="1"><stop stop-color="#fff"/><stop offset=".19" stop-color="${metal}"/><stop offset=".37" stop-color="#53515a"/><stop offset=".52" stop-color="${metal}"/><stop offset=".68" stop-color="#faf0dd"/><stop offset=".73" stop-color="${metal}"/><stop offset="1" stop-color="#3e3940"/></linearGradient></defs>
  <g stroke="#120f13" stroke-linejoin="round" fill="${steel}">${r>=3?arc(8,'<path d="M42 18L33 1L46 9L50 -4L54 9L67 1L58 18Z"/>'):''}
  <path d="${frame}" stroke-width="2"/><path d="${frame}" transform="translate(4 4)scale(.92)" fill="#19191e" stroke="${accent}"/>
  <circle cx="50" cy="50" r="${a}" fill="${r===5?'#23090e':'#0b0d11'}" stroke="${steel}" stroke-width="3"/>
  ${r?arc(8+v%5,'<path d="M47 14L50 9L53 14L50 16Z"/>'):''}
  ${r>=2?arc(24,'<path d="M49 18L50 15L51 18Z" stroke="none"/>'):''}
  ${r>=4?arc(4,'<path d="M39 11Q48 10 50 0Q52 10 61 11L50 16Z"/><path d="M50 4L54 10L50 14L46 10Z" fill="'+accent+'"/>'):''}
  <g transform="translate(${(v%3)+5} ${(v%3)+5}) scale(${.9-(v%3)*.02})"><path d="${motifs[cat]}" fill-rule="evenodd" stroke-width="1.2"/></g>
  ${r>=2?arc(2,'<path d="M24 27L28 20L39 16L33 21L41 19L33 24Z" fill="'+steel+'" stroke-width=".6"/>'):''}
  ${r>=3?arc(4,'<path d="M25 26L24 34L19 31L18 38L15 35L17 29Z" fill="'+accent+'" stroke-width=".7"/>'):''}
  ${r>=4?arc(2,'<path d="M20 64L23 74L32 80L25 72L33 75L27 69L29 65Z" stroke-width=".6"/>'):''}
  ${hide?'':trim(cat,v,r,steel,accent)+seal(n,cat,v,accent)}
  ${r===5?arc(3,'<path class="feRune" d="M50 11L55 18L50 23L45 18Z" fill="#ff3249" stroke-width=".8"/>'):''}
  ${arc(2,'<path d="M12 41L17 50L12 59L7 50Z" fill="'+accent+'"/>')}
  <path d="M34 80L50 83L66 80L63 91L50 95L37 91Z" fill="#121216" stroke="${metal}"/>
  <text x="50" y="91" text-anchor="middle" font-family="serif" font-size="9" font-weight="bold" fill="${accent}" stroke="none">${hide?'?':String(v+1).padStart(2,'0')}</text></g></svg>`
 }
 const unique=(arr,f)=>[...new Map(arr.map(x=>[f(x),x])).values()]
 function evaluate(){
  let raw=samples()
  const accepted=new Set(raw.filter(r=>r.sets.every(s=>Number.isInteger(+s.rep)&&+s.rep>0&&+s.rep<=100&&parse(s.kg)>=0&&parse(s.kg)<=800)).map(r=>r.a))
  let all=unique(db.history.filter(a=>accepted.has(a)&&a.date<=day()),a=>a.key||a.date+'|'+a.id)
  const h=unique(all,a=>a.date+'|'+a.id).sort((x,y)=>x.date.localeCompare(y.date))
  const approved=new Set(h),s=raw.filter(r=>approved.has(r.a)&&r.sets.every(z=>+z.rep<=100&&parse(z.kg)<=800))
  const cards=unique((db.cardio||[]).filter(c=>c.date<=day()&&(c.ms??c.min*60000)>=60000),c=>c.date+'|'+c.kind+'|'+c.min+'|'+c.km).sort((x,y)=>x.date.localeCompare(y.date))
  const walk=cards.filter(c=>mode(c)==='walk'),run=cards.filter(c=>mode(c)==='run')
  const days=unique(h,x=>x.date),months=unique(days,x=>x.date.slice(0,7)),weeks=unique(days,x=>monday(x.date))
  const marks=[...Iron.records(s,[]).values()],pr=marks.flatMap(a=>a[0].k.startsWith('kg:')?a.slice(1):[]).sort((a,b)=>a.date.localeCompare(b.date))
  const data=[],ids=cats.map(()=>0)
  function milestone(c,title,req,goal,n,when,rank=1){
   let id='m'+(100*c+ids[c]++)
   data.push({id,c,title,req,goal,n,rank,when:n>=goal?when||day():null,xp:[15,25,45,70,110,180,90][rank]})
  }
  function seriesOf(c,names,req,goals,items,fn=()=>1,best=false,levels){
   const labels=names.split('|')
   goals.forEach((g,j)=>{
    let n=0,d
    for(let a of items){let v=fn(a);n=best?Math.max(n,v):n+v;if(!d&&n>=g)d=a.date}
    milestone(c,labels[j],req.replace('#',fmt(g)),g,n,d,levels?.[j]??Math.min(5,Math.floor(6*j/goals.length)))
   })
  }
  function first(c,title,req,items,rank=1){milestone(c,title,req,1,items.length,items[0]?.date,rank)}
  const legacy=totals(),l=h
  seriesOf(0,'Primeiro Sangue|Homem de Ferro|Centurião','Concluir # treino(s).',[1,50,100],l)
  first(0,'Leg Day Survivor','Concluir uma sessão só de pernas.',l.filter(a=>a.ex.length&&a.ex.every(x=>groupOf(x.name)==='Pernas')))
  milestone(0,'Disciplina de Aço','Atingir a meta por quatro semanas seguidas.',4,legacy.streak,day(),3)
  milestone(0,'Quebra de Limites','Superar a carga anterior em um exercício.',1,legacy.pr,pr[0]?.date,2)
  first(0,'Primeiro Contato','Registrar uma série com RIR.',s.filter(x=>x.sets.some(z=>z.rir!=null&&z.rir!=='')),0)
  first(0,'Fogo baixo','Marcar aquecimento e trabalho na mesma sessão.',h.filter(a=>a.ex.some(x=>x.sets.some(t=>t.warm))))
  first(0,'Diário da forja','Anotar uma observação em um treino.',h.filter(a=>a.note?.trim()),0)
  first(0,'Primeiro fôlego','Salvar um cardio de pelo menos um minuto.',cards,0)
  const planned=days.filter(d=>{let m=Iron.metrics(d.date);return d.planned||m.s.rows.some(x=>x.hit&&!['aero','rest'].includes(x.id))||m.lifts.some(x=>x.agMode==='rotate'&&!x.repeatOnly&&x.planned!==false)})
  const hits=weeks.filter(d=>{let w=monday(d.date);if(byDays(w,6)>day())return false;let r=Iron.adherence(w,byDays(w,6));return r.total&&r.total===r.hits})
  function chain(items,k,next){
   let longest=0,current=0,prev
   return items.map(x=>{let w=k(x);current=prev&&next(prev)===w?current+1:1;prev=w;longest=Math.max(longest,current);return {date:x.date,n:longest}})
  }
  let chains=arr=>chain(arr,x=>monday(x.date),w=>byDays(w,7))
  seriesOf(1,'Ritual|O Implacável|Pacto de aço|O Inabalável|O Monólito|Lenda do Ferro','Treinar em # semanas consecutivas.',[2,4,8,13,26,52],chains(weeks),x=>x.n,true)
  seriesOf(1,'Palavra dada|Compromisso de ferro|Calendário de aço|Engrenagem perfeita','Concluir todos os compromissos em # semanas seguidas com plano.',[1,2,4,12],chains(hits),x=>x.n,true)
  seriesOf(1,'Na risca|O guardião da ficha|O arquivista','Cumprir o plano em # dias.',[5,20,60],planned)
  for(let [j,n] of ['Punho firme','Trava de segurança','Cinco pilares','A muralha','O bastião'].entries()){
   const a=unique(pr,x=>x.k),g=[1,3,5,10,20][j]
   milestone(2,n,'Subir a melhor carga em '+g+' exercícios diferentes.',g,a.length,a[g-1]?.date,j+1)
  }
  for(let [j,g] of [2,4,8,12].entries()){
   let n=new Map(),max=0,d
   for(let x of pr){let v=(n.get(x.k)||0)+1;n.set(x.k,v);max=Math.max(v,max);if(v===g&&!d)d=x.date}
   milestone(2,['Reforço','A bigorna','Hércules','Atlas'][j],'Superar a carga do mesmo exercício '+g+' vezes.',g,max,d,j+2)
  }
  seriesOf(3,'Pulso|Chama constante|Vento contrário|Fôlego de aço|Horizonte aberto','Acumular # minutos de cardio.',[30,120,600,1500,6000],cards,c=>(c.ms??c.min*60000)/60000)
  seriesOf(3,'Repetidor|A máquina desperta|Ferro em movimento|Fornalha|O mecanismo eterno','Somar # repetições de trabalho.',[100,1000,5000,15000,50000],s,x=>x.reps)
  seriesOf(4,'A primeira cicatriz|Trinca de prata|Colecionador de recordes|Arquivo de guerra|Quebra-muralhas|O insuperável','Registrar # novos máximos de carga.',[1,3,10,25,50,100],pr)
  seriesOf(4,'Selo duplo|Oficina de recordes|História reescrita','Melhorar a carga em # datas diferentes.',[2,12,40],unique(pr,x=>x.date))
  seriesOf(5,'A forja|O peso do silêncio|Senhor das anilhas|Guindaste|A catedral do ferro|Titã|Montanha negra','Somar # kg de volume em séries de trabalho.',[1000,5000,20000,50000,100000,500000,1000000],s,x=>x.volume)
  seriesOf(5,'Dez elos|Cota de malha|Corrente de aço|Portão de ferro|O construtor','Registrar # séries de trabalho.',[10,100,500,1000,3000],s,x=>x.sets.length)
  const names='Trono reto|Linha do horizonte|Asas de aço|Subida livre|A correnteza|O ferreiro|Fundação|Passo firme|Prensa hidráulica|Dobradiça|Lâmina frontal|Mola de aço|Arco externo|Portão fechado|Ponte de pedra|O chão treme|Na ponta dos pés|Erga a coroa|Envergadura|Farol|Retaguarda|Punho de ferro|Tridente|Núcleo|Alavanca|A roda|Rosca de aço|Coluna de pedra|Espiral'.split('|')
  const patterns='press push fly pull row shrug squat single legpress hinge extension curlleg abduct adduct hip dead calf overhead lateral front rear curl tri crunch raise roll wrist back oblique'.split(' ')
  patterns.forEach((k,j)=>{
   let a=unique(s.filter(x=>(moves.get(x.name)||pref().custom?.find(m=>m.name===x.name))?.family===k),x=>x.date),g=3+j%3
   milestone(6,names[j],moves.entries&&[...moves].filter(([,m])=>m.family===k).map(([n])=>n).slice(0,3).join(' ou ')+' e variações dessa família em '+g+' dias.',g,a.length,a[g-1]?.date,1+j%3)
  })
  const sigils='Abóbada|Couraça|Base da muralha|Vanguarda|Ombreiras|Escudo traseiro|Braço da ordem|Martelo triplo|O elo oculto|Garras|O manto|Asas da noite|Entre lâminas|Eixo de ferro|O centro|Flanco|Motor da marcha|Quatro torres|Arco posterior|Ponte interna|Estabilidade|Raiz'.split('|')
  units.forEach((u,i)=>{
   let a=unique(s.filter(x=>x.direct.includes(i)||x.indirect.includes(i)),x=>monday(x.date))
   milestone(7,sigils[i],u+' com estímulo direto ou auxiliar em seis semanas diferentes.',6,a.length,a[5]?.date,2)
  })
  seriesOf(8,'Batimento|O metrônomo|Sob o mesmo céu|Roda viva|Pulso eterno','Registrar cardio em # dias diferentes.',[3,10,30,75,150],unique(cards,x=>x.date))
  seriesOf(8,'Rastro|Estrada infinita|Linha do tempo|Volta ao mundo','Somar # km de cardio.',[10,50,250,1000],cards,c=>+c.km||0)
  first(8,'Duas rodas','Registrar uma pedalada.',cards.filter(x=>mode(x)==='bike'))
  seriesOf(8,'Dez mil passos','Somar # passos em atividades registradas.',[10000],cards,x=>+x.steps||0,false,[2])
  const road=(c,items,names,days,km)=>{
   seriesOf(c,names,'Completar # km em uma '+(c===9?'corrida.':'caminhada.'),[1,3,5,10],items,x=>+x.km||0,true,[0,1,3,4])
   seriesOf(c,days,'Registrar '+(c===9?'corrida':'caminhada')+' em # dias.',[3,12,30,100],unique(items,x=>x.date))
   seriesOf(c,km,'Acumular # km '+(c===9?'correndo.':'caminhando.'),[25,100,500],items,x=>+x.km||0)
  }
  road(9,run,'Largada|Ritmo de rua|Cinco de fogo|Dez de aço','Pista aberta|O corredor|Faísca veloz|Mercúrio','Correio da noite|Veloz e constante|Rota do trovão')
  road(10,walk,'O primeiro quilômetro|Pela calçada|O peregrino|A marcha dos gigantes','Bota nova|Pé na estrada|Passos de bronze|O viajante','Caminho antigo|Trilha de ferro|Andarilho eterno')
  seriesOf(11,'Explorador|Livro aberto|Cartógrafo|Enciclopédia','Experimentar # exercícios distintos.',[5,15,30,55],unique(s,x=>x.norm))
  seriesOf(11,'Dupla modalidade|O versátil|Horizontes','Registrar # tipos de cardio.',[2,3,5],unique(cards,x=>x.kind))
  seriesOf(11,'Rota alternativa|Ordem dos equipamentos','Usar # tipos de equipamento.',[3,5],unique(s.filter(x=>moves.has(x.name)),x=>moves.get(x.name).kit))
  for(let [k,t,d] of [['profile','Brasão','Criar um perfil na Comunidade.'],['post','Voz na sala','Publicar pela primeira vez.'],['comment','Parceiro de série','Comentar uma publicação.'],['follow','Nova aliança','Seguir um perfil aprovado.'],['react','Respeito','Reagir a uma publicação.'],['challenge','Na arena','Participar de um desafio.'],['won','Missão cumprida','Concluir um desafio.'],['routine','Ficha compartilhada','Publicar uma ficha.']])first(12,t,d,pref().social?.[k]?[{date:pref().social[k]}]:[],k==='won'?3:1)
  seriesOf(13,'Memória muscular|O lapidador|Mestre da técnica','Avançar nas repetições na mesma carga # vezes.',[1,8,30],marks.flatMap(a=>a[0].k.startsWith('rep:')?a.slice(1):[]).sort((a,b)=>a.date.localeCompare(b.date)))
  const firstOfEach=db.plans.map(p=>h.find(x=>x.id===p.id)).filter(Boolean).sort((a,b)=>a.date.localeCompare(b.date))
  milestone(13,'A volta completa','Registrar todas as fichas do programa atual.',db.plans.length,firstOfEach.length,firstOfEach.at(-1)?.date,2)
  first(13,'Avaliação','Registrar a recuperação muscular.',pref().feedback||[])
  first(13,'Dois caminhos','Combinar musculação e cardio no mesmo dia.',h.filter(a=>cards.some(c=>c.date===a.date)))
  for(let [i,n] of ['O retorno do caído','Renascido das cinzas','Reencontro'].entries()){
   let g=[14,30,90][i];first(14,n,'Retomar após um intervalo registrado de '+g+' dias ou mais.',days.filter((a,j)=>j&&byDays(days[j-1].date,g)<=a.date),2)
  }
  seriesOf(15,'Batismo de ferro|Filho do aço|Veterano|O guardião|A ordem imortal|Imortal','Completar # sessões de musculação.',[10,25,150,250,500,1000],h,()=>1,false,[1,2,3,4,5,5])
  seriesOf(15,'Sangue e ferro|Meio ciclo|Um ano de ferro|Crônicas de aço|O eterno','Treinar em # meses distintos.',[3,6,12,24,36],months)
  first(16,'O alquimista','Registrar três modalidades de cardio no mesmo mês.',cards.filter(a=>new Set(cards.filter(c=>c.date.slice(0,7)===a.date.slice(0,7)).map(mode)).size>=3),6)
  first(16,'O escriba','Salvar uma observação em dez treinos distintos.',h.filter(a=>a.note?.trim()).slice(9),6)
  first(16,'A trindade','Treinar com barra, halteres e peso corporal na mesma sessão.',h.filter(a=>['Barra','Halteres','Peso corporal'].every(k=>a.ex.some(x=>moves.get(x.name)?.kit===k))),6)
  ;['Verão de ferro','Folhas de bronze','Inverno negro','Primavera de aço'].forEach((n,j)=>first(17,n,'Registrar atividade no '+['verão','outono','inverno','período da primavera'][j]+' brasileiro (trimestres desde dezembro).',days.filter(d=>Math.floor((+d.date.slice(5,7)%12)/3)===j),1))
  const closed=months.map(a=>a.date.slice(0,7)).filter(m=>m<day().slice(0,7))
  const completed=closed.filter(m=>{const d=new Date(m+'-01T12:00:00');d.setMonth(d.getMonth()+1,0);let a=Iron.adherence(m+'-01',day(d));return a.total>=4&&a.hits===a.total}).map(m=>{const t=new Date(m+'-01T12:00:00');t.setMonth(t.getMonth()+1,0);return {date:day(t)}})
  first(1,'O mês gravado','Fechar um mês com quatro ou mais compromissos de treino e todos cumpridos.',completed,3)
  const bike=cards.filter(x=>mode(x)==='bike')
  seriesOf(8,'Raio a raio','Pedalar em # dias diferentes.',[7],unique(bike,x=>x.date),()=>1,false,[1])
  seriesOf(8,'Coroa dentada','Somar # km de bicicleta.',[100],bike,x=>+x.km||0,false,[3])
  seriesOf(8,'Corrente sem fim','Pedalar em # meses diferentes.',[6],unique(bike,x=>x.date.slice(0,7)),()=>1,false,[4])
  const both=unique(cards.filter(a=>['walk','run','bike'].includes(mode(a))),mode)
  milestone(11,'Rosa dos ventos','Registrar caminhada, corrida e ciclismo ao longo do tempo.',3,both.length,both[2]?.date,2)
  const better=marks.filter(list=>list[0].k.startsWith('rep:')).flatMap(a=>a.slice(1).filter((x,j)=>x.date!==a[j].date)).sort((a,b)=>a.date.localeCompare(b.date))
  first(13,'Mais uma na conta','Superar as repetições de outro dia na mesma carga.',better,1)
  seriesOf(13,'Elos da técnica','Melhorar repetições com a mesma carga em # exercícios diferentes.',[5],unique(better,x=>x.name.split(' · ').slice(0,-1).join(' · ')),()=>1,false,[3])
  const second=unique(h.filter(a=>firstOfEach.some(x=>x.id===a.id&&x.date!==a.date)),x=>x.id)
  milestone(13,'Segunda passagem','Registrar cada ficha do programa em pelo menos duas datas.',db.plans.length,second.length,second.at(-1)?.date,3)
  const twin=unique(cards.flatMap(c=>{let a=h.find(a=>monday(a.date)===monday(c.date)&&a.date!==c.date);return a?[a.date>c.date?a:c]:[]}),x=>monday(x.date))
  seriesOf(1,'Ritmos alternados','Combinar cardio e musculação em dias diferentes de quatro semanas.',[4],twin,()=>1,false,[2])
  // 3.0.3: append only. Never change the existing IDs or XP.
  const dated=(items,key)=>unique(items,key).sort((a,b)=>a.date.localeCompare(b.date))
  const noteDays=dated(h.filter(a=>a.note?.trim()),a=>a.date)
  seriesOf(0,'Memórias do aço|O cronista','Anotar observações em # dias de treino diferentes.',[5,25],noteDays,()=>1,false,[1,3])
  seriesOf(1,'Dupla forja|Horizonte de ferro','Combinar cardio e musculação em dias diferentes de # semanas.',[12,26],twin,()=>1,false,[3,4])
  const cardioWeeks=new Map()
  for(let c of cards){const w=monday(c.date);let v=cardioWeeks.get(w)||{dates:new Set(),minutes:0};v.dates.add(c.date);v.minutes+=(c.ms??c.min*60000)/60000;cardioWeeks.set(w,v)}
  const aerobic=Array.from(cardioWeeks).filter(([w,v])=>v.dates.size>=2&&v.minutes>=60&&byDays(w,6)<=day()).map(([w])=>({date:byDays(w,6)})).sort((a,b)=>a.date.localeCompare(b.date))
  seriesOf(3,'Ritmo de bronze|Ritmo de prata|Ritmo de ouro','Somar 60 minutos de cardio em pelo menos dois dias de # semanas completas.',[4,12,26],aerobic,()=>1,false,[2,3,4])
  const repDates=dated(better,a=>a.date)
  seriesOf(4,'A pequena vitória|Marca sobre marca|O gravador','Melhorar repetições na mesma carga em # datas distintas.',[3,12,40],repDates,()=>1,false,[1,3,4])
  const muscleMonths=new Map()
  for(let a of s){const m=a.date.slice(0,7);const v=muscleMonths.get(m)||new Set();a.direct.forEach(i=>v.add(i));muscleMonths.set(m,v)}
  const balanced=Array.from(muscleMonths).filter(([,v])=>v.size>=8&&[...v].some(i=>i>=16)&&[...v].some(i=>i<=13)).map(([m])=>({date:h.filter(a=>a.date.slice(0,7)===m).at(-1).date})).sort((a,b)=>a.date.localeCompare(b.date))
  seriesOf(7,'Armadura completa|Forjado por inteiro','Registrar estímulo direto em oito regiões, incluindo tronco ou braços e pernas, em # meses.',[1,6],balanced,()=>1,false,[2,4])
  seriesOf(8,'Pedal de bronze|Pedal de prata','Registrar bicicleta em # dias distintos.',[20,50],dated(bike,a=>a.date),()=>1,false,[2,3])
  seriesOf(8,'Estrada de cobre|Estrada de obsidiana','Acumular # km de bicicleta.',[300,1000],bike,x=>Math.max(0,+x.km||0),false,[3,5])
  seriesOf(13,'Oficina da precisão|A mão do mestre','Registrar RIR em # datas diferentes de musculação.',[10,50],dated(s.filter(x=>x.sets.some(z=>z.rir!=null&&z.rir!=='')),a=>a.date),()=>1,false,[2,4])
  seriesOf(15,'O ano das sessões|A dinastia','Completar # sessões de musculação.',[365,750],h,()=>1,false,[4,5])
  return {data,days,planned,pr,cards,weeks}
 }
 let cached,latest=[],category='',filter='',rarity='',order='near',query='',limit=24
 function refresh(){
  const p=pref(),r=evaluate(),a=p.awards??={},ledger=p.points??={},before=Object.keys(a).length
  latest=[]
  for(let x of r.data)if(!a[x.id]&&x.when){a[x.id]=x.when;latest.push(x)}
  // Créditos limitados por data, e não pelo identificador que o cliente pode recriar.
  const earn=(k,d,n)=>ledger[k+d]=Math.max(ledger[k+d]||0,n)
  for(let a of r.days)earn('t',a.date,10)
  for(let a of r.planned)earn('p',a.date,5)
  for(let a of r.pr)earn('r',a.date,4)
  for(let a of r.cards)if((a.ms??a.min*60000)>=300000)earn('c',a.date,6)
  for(let a of r.weeks)earn('w',byDays(a.date,-weekday(a.date)),6)
  for(let id of p.won||[])earn('d',p.winWeeks?.[id]||id,30)
  cached=r.data
  return latest
 }
 function progress(){
  const p=pref(),xp=sum(cached||[],x=>p.awards?.[x.id]?x.xp:0)+sum(Object.values(p.points||{}),Number)
  let level=1;while(level<100&&xp>=threshold(level+1))level++
  const options=titles.filter((x,i)=>steps[i]<=level),title=options.includes(p.title)?p.title:options.at(-1)
  return {level,xp,options,title,next:threshold(level+1),progress:level===100?1:(xp-threshold(level))/(threshold(level+1)-threshold(level))}
 }
 function strip(){
  if(pref().hide)return ''
  let p=progress()
  return `<div class="feXP"><div class="between"><b>${e(p.title)} · Nível ${p.level}</b><small>${p.xp} XP${p.level<100?' / '+p.next:''}</small></div><div class="meter"><i style="width:${p.progress*100}%"></i></div>${(pref().pins||[]).map(id=>{let x=cached?.find(x=>x.id===id);return x?b('badge',x.title,id,'small') :''}).join('')}</div>`
 }
 const percent=x=>Math.max(0,Math.min(1,x.goal>0?x.n/x.goal:0))
 const isWon=x=>Boolean(pref().awards?.[x.id])
 const secret=x=>x.rank===6&&!isWon(x)
 const normalized=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 const medalMeter=(x,won=false)=>'<div class="feMedalMeter" aria-hidden="true"><i style="width:'+Math.round((won?1:percent(x))*100)+'%"></i></div>'
 function filtered(){
  const text=normalized(query)
  let list=cached.filter(x=>(category===''||x.c===+category)&&(!filter||isWon(x)===(filter==='yes'))&&(rarity===''||x.rank===+rarity)&&(!text||normalized(secret(x)?'Secreta':x.title+' '+x.req+' '+cats[x.c]).includes(text)))
  if(order==='near')list.sort((a,b)=>Number(isWon(a))-Number(isWon(b))||((secret(b)?-1:percent(b))-(secret(a)?-1:percent(a)))||a.rank-b.rank)
  else if(order==='rare')list.sort((a,b)=>b.rank-a.rank||Number(isWon(b))-Number(isWon(a)))
  else if(order==='new')list.sort((a,b)=>(pref().awards?.[b.id]||'').localeCompare(pref().awards?.[a.id]||'')||a.c-b.c)
  return list
 }
 function medalGrid(list){
  return list.slice(0,limit).map(x=>{
   let won=pref().awards[x.id],hide=secret(x),rank=ranks[x.rank]
   return '<button type="button" class="feBadgeCard '+(won?'earned':'locked')+' rank'+x.rank+'" data-a="febadge" data-v="'+x.id+'" style="--badge-color:'+gems[x.rank]+'"><span class="feRank">'+rank+'</span>'+badge(x.id,x.rank,hide)+'<b>'+(hide?'Conquista secreta':e(x.title))+'</b>'+(hide?'<small>Descubra no treino</small>':medalMeter(x,!!won)+'<small>'+(won?'Conquistada · '+date(won):fmt(Math.min(x.goal,x.n))+' / '+fmt(x.goal))+'</small>')+'<span class="feBadgeXp">'+(hide?'XP oculto':'+'+x.xp+' XP')+'</span></button>'
  }).join('')
 }
 function redrawMedals(){
  const list=filtered(),grid=$('#feMedalGrid')
  grid.innerHTML=medalGrid(list)||'<p class="feNoMedals">Nenhuma conquista encontrada. Tente outros filtros.</p>'
  $('#feMedalCount').textContent=list.length+' conquistas'
  $('#feMedalMore').innerHTML=limit<list.length?b('moreMedals','Mostrar mais','','secondary full'):''
 }
 function hall(reset){
  if(pref().hide)return
  const sumBefore=progress().xp;refresh();if(progress().xp!==sumBefore)save()
  if(reset){category='';filter='';rarity='';order='near';query='';limit=24}
  const won=cached.filter(isWon),total=cached.length,rate=Math.round(won.length/total*100)
  const next=cached.filter(x=>!isWon(x)&&!secret(x)&&percent(x)>0).sort((a,b)=>percent(b)-percent(a)||a.rank-b.rank).slice(0,3)
  const pinned=(pref().pins||[]).filter(id=>pref().awards[id]).map(id=>cached.find(x=>x.id===id)).filter(Boolean)
  const rankSummary=ranks.map((t,i)=>{let all=cached.filter(x=>x.rank===i).length,n=won.filter(x=>x.rank===i).length;return '<button type="button" data-a="femedalRarity" data-v="'+i+'" class="feRaritySummary" style="--badge-color:'+gems[i]+'"><span>'+t+'</span><strong>'+n+'/'+all+'</strong></button>'}).join('')
  pop('Salão de conquistas',strip()+'<section class="feCollection"><div class="between"><div><small>COLEÇÃO FERRO</small><h2>'+won.length+' <span>/ '+total+'</span></h2></div><strong>'+rate+'%</strong></div><div class="feMedalMeter"><i style="width:'+rate+'%"></i></div><div class="feRankSummary">'+rankSummary+'</div>'+bar(b('title','Escolher título'))+'</section>'
   +'<section class="feMedalSection"><h3>Vitrine <small>'+pinned.length+'/6</small></h3>'+(pinned.length?'<div class="fePinnedMedals">'+pinned.map(x=>'<button type="button" data-a="febadge" data-v="'+x.id+'">'+badge(x.id,x.rank)+'<small>'+e(x.title)+'</small></button>').join('')+'</div>':'<p>Abra uma conquista obtida para colocá-la na sua vitrine.</p>')+'</section>'
   +'<section class="feMedalSection"><h3>Próximas conquistas</h3>'+(next.length?next.map(x=>'<button type="button" class="feNextMedal" data-a="febadge" data-v="'+x.id+'" style="--badge-color:'+gems[x.rank]+'">'+badge(x.id,x.rank)+'<span><b>'+e(x.title)+'</b>'+medalMeter(x)+'<small>'+fmt(Math.min(x.goal,x.n))+' / '+fmt(x.goal)+' · '+Math.floor(percent(x)*100)+'%</small></span></button>').join(''):'<p>Registre sua atividade e as metas em andamento aparecerão aqui.</p>')+'</section>'
   +'<div class="feMedalSection"><h3>Todas as insígnias</h3><label>Buscar conquista<input type="search" id="feMedalSearch" value="'+e(query)+'" placeholder="Nome, categoria ou condição"></label><div class="pair">'+sel('cat','Categoria',{'':'Todas',...cats},category)+sel('won','Estado',{'':'Todas',yes:'Conquistadas',no:'Bloqueadas'},filter)+sel('rarity','Raridade',{'':'Todas',...ranks},rarity)+sel('order','Ordenar por',{near:'Mais próximas',rare:'Mais raras',new:'Últimas obtidas',catalog:'Catálogo'},order)+'</div><small id="feMedalCount" aria-live="polite"></small><div class="feMedals" id="feMedalGrid"></div><div id="feMedalMore"></div></div>'
   +detail('Como o XP funciona','<p>Por dia, até 10 XP por musculação, 5 pelo plano, 4 por recorde de carga e 6 por cardio de 5 min. Mais 6 por semana ativa de musculação. Uma recompensa por conquista e até 30 XP por semana de conclusão de desafios. Datas retroativas indicam a primeira evidência disponível ou a data de avaliação. O XP é pessoal e não entra nos rankings. As raridades são níveis definidos pelo FERRO, não percentuais de usuários.</p>'),true)
  const change=(k,set)=>{const el=$('#i'+k);if(el)el.onchange=()=>{set(val(k));limit=24;redrawMedals()}}
  change('cat',v=>category=v);change('won',v=>filter=v);change('rarity',v=>rarity=v);change('order',v=>order=v)
  $('#feMedalSearch').oninput=ev=>{query=ev.target.value;limit=24;redrawMedals()}
  redrawMedals()
 }
 const val=Iron.val
 on('hall',()=>hall(true));on('moreMedals',()=>{limit+=24;redrawMedals()});on('medalRarity',v=>{rarity=v;category='';filter='';query='';limit=24;hall();$('#feMedalSearch').scrollIntoView?.({block:'start'})})
 on('title',()=>pop('Título',progress().options.map(t=>menu('equip',t,t)).join('')))
 on('equip',v=>{if(progress().options.includes(v))pref().title=v;save();hall()})
 on('badge',id=>{
  let x=cached.find(x=>x.id===id);if(!x)return
  let won=pref().awards[id],hide=x.rank===6&&!won
  pop(hide?'Secreta':x.title,`<section class="feInspect rank${x.rank}" style="--badge-color:${gems[x.rank]}"><small class="feRank">${cats[x.c]} · ${ranks[x.rank]}</small>${badge(x.id,x.rank,hide)}<p>${hide?'A condição será revelada ao conquistar.':e(x.req)}</p>${hide?'':medalMeter(x,!!won)}<b>${won?'Conquistada em '+date(won):hide?'?':fmt(Math.min(x.n,x.goal))+' / '+fmt(x.goal)} · ${hide?'XP oculto':x.xp+' XP'}</b></section>`+(won?bar(b('pin',(pref().pins||[]).includes(id)?'Retirar da vitrine':'Exibir no perfil',id),b('publishBadge','Publicar',id)):'')+menu('returnHall','Voltar à sala'))
  modal.classList.add('feFull')
 })
 on('returnHall',()=>hall())
 on('pin',id=>{let p=pref(),v=p.pins??=[];if(!p.awards[id])return;if(v.includes(id))v.splice(v.indexOf(id),1);else if(v.length>=6)return err('A vitrine comporta seis conquistas.');else v.push(id);save();hall()})
 return {refresh,progress,strip,badge,evaluate,hall,get items(){return cached||[]},get latest(){return latest}}
})()
