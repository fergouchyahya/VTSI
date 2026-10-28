const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
Reveal.initialize({width:1600,height:900,margin:0,minScale:.15,maxScale:2,hash:true,center:false,controls:true,progress:true,slideNumber:false,transition:reduced?'none':'fade',transitionSpeed:'fast',backgroundTransition:'none',plugins:[RevealNotes],pdfMaxPagesPerSlide:1,pdfSeparateFragments:false,showNotes:false,help:true});
if (!location.search.includes('print-pdf')) {
  const navigation = document.createElement('nav');
  navigation.className = 'presentation-journey';
  navigation.setAttribute('aria-label', 'Parcours de présentation');
  navigation.innerHTML = '<details><summary>Parcours ☰</summary><div><a href="/">01 · Accueil</a><a href="/archive">03 · NEON ARCHIVE</a><a href="/control">04 · Expérience</a></div></details>';
  document.body.append(navigation);
}
window.addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'd' && !event.ctrlKey && !event.metaKey && !['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) location.href = '/archive';
});
