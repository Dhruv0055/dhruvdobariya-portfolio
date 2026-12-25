import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { portfolioData as data } from '../../data/portfolioData'

const projects = [0,2,9,3,1,4,7,12].map(i=>data.projects[i])
const styles = `#track{--bg:#0a0a0b;--ink:#f4f1ea;--mid:#8d8b86;--line:rgba(244,241,234,.14)}
#track{font-family:'Inter Tight',system-ui,sans-serif;color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased}
#track{height:900vh}
.stage{font-family:"Inter Tight",sans-serif;position:sticky;top:0;height:100vh;height:100svh;overflow:hidden;background:var(--bg)}
.hl{font-family:"Inter Tight",sans-serif;position:absolute;left:0;right:0;font-weight:400;font-size:clamp(40px,6.7vw,130px);line-height:1;letter-spacing:-.055em;white-space:nowrap;text-align:center;will-change:transform}
#l1{top:calc(50% - .98em)}
#l2{top:calc(50% + .03em)}
#l1 span,#l2 span{display:inline-block}
#l1 span{margin-right:15vw}
#l2 span{margin-left:15vw}
#cap{z-index:1;pointer-events:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:15em;text-align:center;font-size:clamp(9px,.74vw,13px);font-weight:500;line-height:1.3;letter-spacing:.03em;text-transform:uppercase;color:var(--ink)}
#gl{z-index:2;pointer-events:none;position:absolute;inset:0;width:100%;height:100%;display:block}
.top{position:absolute;left:32px;right:32px;top:26px;display:flex;align-items:center;justify-content:space-between;pointer-events:none}
.top{justify-content:flex-start}.acts{margin-left:auto}
#pager{display:flex;margin:-26px 0 0 28px;pointer-events:auto}
#pager button{display:grid;place-items:center;width:44px;height:50px;border:1px solid var(--line);border-top:0;margin-left:-1px;font:400 11px 'IBM Plex Mono',monospace;color:var(--mid)}
#glow{position:absolute;left:0;right:0;top:0;height:42%;background:linear-gradient(rgba(244,241,234,.1),rgba(244,241,234,0))}
#cross{position:absolute;left:32px;right:32px;top:37.5%;height:1px;background:var(--line)}
#cross i{position:absolute;left:50%;top:-.62em;margin-left:-.3em;font:400 13px 'IBM Plex Mono',monospace;color:var(--mid);background:var(--bg);padding:0 .3em;line-height:1.2}
.logo{display:flex;align-items:center;gap:9px;font-size:19px;font-weight:600;letter-spacing:.09em}
.logo svg{width:22px;height:18px;fill:var(--ink)}
.acts{display:flex;align-items:center;gap:7px;pointer-events:auto}
.acts :is(a,button){display:flex;align-items:center;gap:9px;height:32px;padding:0 15px;border:1px solid rgba(244,241,234,.55);border-radius:99px;color:var(--ink);text-decoration:none;font-size:12px;font-weight:500;letter-spacing:.06em;transition:background .2s,color .2s}
.acts :is(a,button):hover{background:var(--ink);color:var(--bg)}
.acts :is(a,button) i{width:6px;height:6px;border-radius:50%;background:currentColor}
.acts :is(a,button) b{display:block;width:13px;height:7px;border-top:1px solid currentColor;border-bottom:1px solid currentColor}
#hint{position:absolute;left:50%;top:33px;transform:translateX(-50%);font:400 11.5px 'IBM Plex Mono',monospace;letter-spacing:.06em;color:var(--ink);padding-bottom:6px;border-bottom:1px solid var(--line)}
.bot{position:absolute;left:32px;right:32px;bottom:26px;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;font-size:12.5px;line-height:1.35;pointer-events:none}
.bot p{color:var(--ink);max-width:21em}
.bot .mid{font:400 11.5px 'IBM Plex Mono',monospace;letter-spacing:.06em}
.bot .mid s{text-decoration:none;color:var(--mid);margin:0 .9em}
.bot .r{justify-self:end;display:flex;gap:12px;align-items:center;font:400 11.5px 'IBM Plex Mono',monospace;letter-spacing:.06em}
.bot .r:after{content:"";width:22px;height:1px;background:var(--ink)}
#rule{position:absolute;left:3.5vw;right:3.5vw;top:50%;height:1px;background:var(--line);transform-origin:left;transform:scaleX(0)}
@media (max-width:760px){
  .top{left:18px;right:18px;top:18px}.bot{left:18px;right:18px;bottom:18px;grid-template-columns:1fr auto}.bot .mid{display:none}
  #hint,#pager{display:none}.bot p{max-width:17em;font-size:11px}
}

body:has(#track) #root>div{overflow-x:clip}
body:has(#track:not(.past)) #root>div>header{display:none}
#track .top,#track .bot,#track #hint{z-index:5}
#track .logo,.bot a,.bot button{pointer-events:auto}
#track .logo{letter-spacing:-.04em;font-size:20px}
#track .logo svg{fill:#ff5537}
#track .bot a:hover,#hint:hover,#pager button:hover{color:#ff694e}
#track #cap{width:18em}
#track .bot p{max-width:18em}
#track .bot .mid{display:flex;gap:20px}
#track .bot .mid button{color:#b1afa9}
#track #slots{position:absolute;inset:0;z-index:3;pointer-events:none}
#slots a{position:absolute;pointer-events:auto;border-radius:4px;overflow:hidden}
#slots a span{position:absolute;inset:auto 0 0;padding:30px 12px 10px;background:linear-gradient(transparent,#000b);font:500 12px 'Inter Tight',sans-serif;opacity:0;transition:opacity .2s}
#slots a:is(:hover,:focus-visible) span{opacity:1}
#track .navlist{position:absolute;right:0;top:44px;display:grid;width:210px;padding:14px 20px;background:#f4f1ea;color:#111;border-radius:12px;pointer-events:auto}
#track .navlist a{padding:9px 0;border-bottom:1px solid #1112}
#track .navlist a:hover{color:#c32c14}
#track.still-grid{height:100svh;min-height:520px}
.still-grid .stage{height:100%}
.still-grid :is(.hl,#cap,#cross,#pager,#pause,#gl,.scrollcue){display:none!important}
#track.still-grid #slots{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;inset:18% 10%;align-content:center}
.still-grid #slots a{position:relative;aspect-ratio:1.59;max-height:29svh;width:100%;background-size:cover;background-position:center}
.still-grid #slots a span{opacity:1}
#track .scrollcue{position:absolute;top:calc(89.28% - 35px);left:32px;font:11px "IBM Plex Mono",monospace;color:#b1afa9;letter-spacing:.08em}
#track .scrollcue:hover{color:white}
@media(max-width:760px){
 #track .logo{font-size:16px;gap:5px}
 #track .logo svg{width:17px}
 #track .acts :is(a,button){padding:0 10px;font-size:10px}
 #track .bot .mid{position:absolute;bottom:42px;left:0;right:0;justify-content:space-between;font-size:10px}
 #track .bot p{max-width:14em}
 #track .bot .r{font-size:10px}
 #track #cap{font-size:9px;width:17em}
 #track .hl{font-size:10vw}
 #track .scrollcue{left:18px}
 #track.still-grid #slots{grid-template-columns:repeat(2,1fr);gap:7px;inset:14% 5% 20%}
 #slots a span{font-size:10px;padding:15px 7px 6px}
}
@media(max-width:380px){#track .acts a{display:none}}
@media(max-height:500px){#track .bot p,#track .bot .mid{display:none}#track .bot{display:flex;justify-content:flex-end;bottom:10px}#track .top{top:10px}#track #hint{display:none}}
`

export function Hero(){
  const track=useRef<HTMLDivElement>(null)
  const [menu,setMenu]=useState(false)
  const [fallback,setFallback]=useState(true)
  useEffect(()=>{
    const el=track.current!
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    let dispose:(()=>void)|undefined
    let generation=0
    const update=()=>el.classList.toggle('past',el.getBoundingClientRect().bottom<=0)
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenu(false)}
    async function start(){
      const id=++generation
      dispose?.()
      dispose=undefined
      setFallback(true)
      if(mq.matches)return
      try{
        const engine='https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'
        const ribbon='/ribbon.js'
        const [three,mod]=await Promise.all([import(/* @vite-ignore */engine),import(/* @vite-ignore */ribbon)])
        if(id!==generation)return
        setFallback(false)
        requestAnimationFrame(()=>{
          if(id!==generation)return
          try { dispose=mod.mount(three,projects) }
          catch { setFallback(true) }
        })
      }catch{if(id===generation)setFallback(true)}
    }
    start()
    update()
    mq.addEventListener('change',start)
    window.addEventListener('scroll',update)
    window.addEventListener('keydown',escape)
    return ()=>{generation++;dispose?.();mq.removeEventListener('change',start);window.removeEventListener('scroll',update);window.removeEventListener('keydown',escape)}
  },[])
  function jump(fraction:number){
    const el=track.current!
    window.scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.offsetHeight-el.firstElementChild!.clientHeight)*fraction,behavior:'smooth'})
  }
  return <div id="track" ref={track} className={fallback?'still-grid':''}>
    <section className="stage" id="stage" aria-label="Featured edits" onClick={()=>setMenu(false)}>
      <style>{styles}</style>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter+Tight:wght@400;500;600&display=swap"/>
      <h1 aria-label={data.brandName+' — '+data.profession+' — Craft in motion'}>
        <div className="hl" id="l1" aria-hidden="true"><span>CRAFT IN</span></div>
        <div className="hl" id="l2" aria-hidden="true"><span>MOTION</span></div>
      </h1>
      <div id="cap">{data.brandName}<br/>{data.profession}</div>
      <div id="glow"><button className="scrollcue" onClick={()=>jump(.40)}>SCROLL TO EXPLORE ↓</button></div>
      <div id="cross"><i>+</i></div><div id="rule"/>
      <canvas id="gl" aria-hidden="true"/>
      <div id="slots" key={fallback?"still":"motion"} hidden={!fallback}>
        {projects.slice(0,6).map(item=><Link key={item.slug} to={'/work/'+item.slug} style={fallback?{backgroundImage:'url('+item.posterImage+')',backgroundPosition:'50% 35%'}:{}}><span>{item.title} ↗</span></Link>)}
      </div>
      <Link id="hint" to="/contact">START A PROJECT →</Link>
      <header className="top">
        <Link className="logo" to="/" onClick={()=>jump(0)}><svg viewBox="0 0 24 18"><path d="M0 0h6l6 9-6 9H0l6-9zm11 0h6l6 9-6 9h-6l6-9z"/></svg>{data.brandName}</Link>
        <div id="pager"><button aria-label="Show ribbon" onClick={()=>jump(.4)}>←</button><button aria-label="Skip to grid" onClick={()=>jump(.8)}>→</button></div>
        <nav className="acts"><a href={'https://wa.me/'+data.contact.whatsappNumber}><i/>LET'S TALK</a><button aria-expanded={menu} onClick={e=>{e.stopPropagation();setMenu(!menu)}}>{menu?'CLOSE':'MENU'}<b/></button></nav>
        {menu&&<nav className="navlist">{[['Work','/work'],['Services','/#services'],['Reviews','/#testimonials'],['About','/about'],['Contact','/contact']].map(([label,url])=><Link key={url} to={url}>{label} ↗</Link>)}</nav>}
      </header>
      <footer className="bot">
        <p>{data.profession}<br/><a href={data.masterDriveFolder} target="_blank" rel="noreferrer">Open Drive portfolio ↗</a></p>
        <div className="mid"><button id="pause">Ⅱ PAUSE</button><Link to="/work">ALL WORK ({data.projects.length}) ↗</Link></div>
        <a className="r" href={data.showreel.videoUrl} target="_blank" rel="noreferrer">VIEW SHOWREEL</a>
      </footer>
    </section>
  </div>
}
