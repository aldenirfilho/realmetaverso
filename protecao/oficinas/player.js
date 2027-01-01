(() => {
  'use strict';
  const t = (pt,en) => document.documentElement.lang === 'en' ? en : pt;
  const films = [...document.querySelectorAll('video')];
  films.forEach(film => {
    // The Portuguese captions are part of the picture. Put optional tracks above them.
    for (const track of film.querySelectorAll('track')) {
      const align = () => {
        for (const cue of track.track.cues || []) {
          cue.snapToLines = false;
          cue.line = 2;
        }
      };
      track.addEventListener('load',align);
      align();
    }
    const frame = document.createElement('div');
    frame.className = 'player';
    const start = document.createElement('button');
    start.className = 'play';
    start.setAttribute('aria-label',t('Assistir a ','Play ')+film.getAttribute('aria-label'));
    start.textContent = '▶  '+t('Assistir','Play');
    film.before(frame);
    frame.append(film,start);
    film.controls = false;
    function reveal() {
      start.hidden = true;
      film.controls = true;
    }
    start.onclick = () => {
      reveal();
      film.focus();
      film.play().catch(() => { film.controls = true; });
    };
    film.onplay = () => {
      reveal();
      films.forEach(other => { if (other !== film) other.pause(); });
    };
  });

})();
