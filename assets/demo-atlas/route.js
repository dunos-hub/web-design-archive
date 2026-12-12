const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion = params.has('motion') ? params.get('motion') !== 'off' : !reduced;
document.documentElement.dataset.motion = motion ? 'on' : 'off';
document.querySelector('#cross-document').disabled = !motion;
document.querySelectorAll('a[href]').forEach(link => {
  const url = new URL(link.href);
  if (url.origin === location.origin) {
    url.searchParams.set('motion', motion ? 'on' : 'off');
    link.href = url.href;
  }
});
