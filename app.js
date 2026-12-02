(() => {
    const cfg = window.UCCM_CONFIG,
      home = document.getElementById('home-screen'),
      opts = document.getElementById('options-screen'),
      player = document.getElementById('player-screen'),
      question = document.getElementById('question-screen');
    const list = document.getElementById('option-list'),
      video = document.getElementById('demo-video'),
      frame = document.getElementById('video-frame'),
      error = document.getElementById('video-error');
  
    let activeId = null,
      activeExperience = null,
      activeOption = null,
      level = 'root',
      lastView = null,
      askTimer = null;

    /* Line icons for the answer cards (stroke = currentColor) */
    const ICONS = {
      infection: '<circle cx="24" cy="24" r="9"/><path d="M24 7v6M24 35v6M7 24h6M35 24h6M12 12l4.2 4.2M31.8 31.8L36 36M12 36l4.2-4.2M31.8 16.2L36 12"/><circle cx="21" cy="22" r="1.6" fill="currentColor"/><circle cx="27" cy="26.5" r="1.6" fill="currentColor"/>',
      edema: '<path d="M24 7C17 17 13 23 13 29a11 11 0 0 0 22 0c0-6-4-12-11-22z"/><path d="M19 30a5 5 0 0 0 5 5"/>',
      scar: '<ellipse cx="24" cy="24" rx="17" ry="11"/><path d="M14 24c3-3 6 3 9 0s6 3 9 0 4 1 4 1"/><path d="M17 19l2 2M27 28l2 2"/>',
      fungal: '<path d="M24 40V24M24 24l-9-9M24 24l9-9M15 15l-6 1M15 15l-1-6M33 15l6 1M33 15l1-6M24 31l-7 3M24 31l7 3"/><circle cx="24" cy="24" r="2" fill="currentColor"/>',
      bacterial: '<rect x="8" y="12" width="17" height="8" rx="4" transform="rotate(-20 16.5 16)"/><rect x="22" y="24" width="17" height="8" rx="4" transform="rotate(15 30.5 28)"/><rect x="9" y="29" width="13" height="7" rx="3.5" transform="rotate(-35 15.5 32.5)"/>',
      other: '<circle cx="24" cy="24" r="16"/><path d="M19 19.5a5 5 0 1 1 7 4.6c-1.4.6-2 1.6-2 3V29"/><circle cx="24" cy="34" r="1.6" fill="currentColor"/>',
      progress: '<path d="M7 36l10-10 7 6 15-17"/><path d="M30 15h9v9"/><path d="M7 41h34" opacity=".4"/>',
      stable: '<path d="M7 26c6-2 10 2 17 0s11-2 17 0"/><path d="M7 41h34" opacity=".4"/><path d="M7 12h34" opacity=".4"/>'
    };
    const icon = (k) => `<svg viewBox="0 0 48 48" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ''}</svg>`;
  
    const show = (el) => {
      [home, opts, question, player].forEach((s) => s.classList.add('hidden'));
      el.classList.remove('hidden');
      document.body.classList.toggle('is-home', el === home);
      // The kiosk is viewport-locked; avoid scroll jumps during navigation.
      document.documentElement.style.setProperty('--uccm-vh', `${window.visualViewport?.height || window.innerHeight}px`);
    };
  
    function render(items, viewLevel, title, eyebrow, description, questionKey) {
      clearTimeout(askTimer);
      level = viewLevel;
      lastView = { items, viewLevel, title, eyebrow, description, questionKey };
      const logo = document.getElementById('options-logo');
      logo.src = activeExperience.logo;
      logo.alt = activeExperience.title + ' logo';
      document.getElementById('options-title').textContent = title;
      document.getElementById('options-eyebrow').textContent = eyebrow;
      document.getElementById('options-description').textContent = description || '';
      list.replaceChildren();
  
      items.forEach((item) => {
        const b = document.createElement('button');
        b.className = 'option-card ' + (item.cases ? 'model-card' : 'case-card');
        if (/\.jpe?g$/i.test(item.image)) b.classList.add('photo');
        if (/\/models\//.test(item.image)) b.classList.add('model-art');
        const art = document.createElement('span');
        art.className = 'option-art';
        const img = document.createElement('img');
        img.src = item.image;
        img.alt = item.label + ' image';
        art.append(img);
  
        const titleEl = document.createElement('strong');
        titleEl.textContent = item.label;
        const sub = document.createElement('small');
        sub.textContent = item.cases ? 'OPEN MODEL' : 'TAP TO PLAY';
        b.append(art, titleEl, sub);
  
        b.addEventListener('click', () => {
          if (item.cases) {
            render(
              item.cases,
              'cases',
              item.label + ': SELECT A PATIENT',
              'SELECT A PATIENT',
              'Tap a patient image once, answer the question, and its video starts.',
              item.question
            );
          } else if (questionKey && cfg.questions[questionKey]) {
            ask(item, cfg.questions[questionKey]);
          } else {
            play(item);
          }
        });
        list.append(b);
      });
  
      show(opts);
    }
  
    function openExperience(id) {
      activeId = id;
      activeExperience = cfg.experiences[id];
      if (id === 'kpop') {
        play(activeExperience.options[0]);
        return;
      }
      if (id === 'infection') {
        render(
          activeExperience.options,
          'root',
          activeExperience.title,
          'SELECT A MODEL',
          activeExperience.description
        );
      } else {
        render(
          activeExperience.options,
          'root',
          activeExperience.title,
          'SELECT A PATIENT',
          activeExperience.description,
          activeExperience.question
        );
      }
    }

    /* Question before the video: tap an answer → "Locked in" → that patient's video plays */
    function ask(item, q) {
      clearTimeout(askTimer);
      const img = document.getElementById('question-image');
      img.src = item.image;
      img.alt = item.label + ' image';
      question.classList.toggle('photo', /\.jpe?g$/i.test(item.image));
      document.getElementById('question-code').textContent = item.code || '';
      document.getElementById('question-patient').textContent = item.label;
      document.getElementById('question-eyebrow').textContent = q.eyebrow || '';
      document.getElementById('question-title').textContent = q.title;
      document.getElementById('question-lead').textContent = q.lead || '';
      const box = document.getElementById('answer-list'),
        lock = document.getElementById('locked-in');
      lock.classList.add('hidden');
      lock.replaceChildren();
      box.className = 'answer-grid n' + q.answers.length;
      box.replaceChildren();
      let locked = false;
      q.answers.forEach((a, i) => {
        const b = document.createElement('button');
        b.className = 'answer-card';
        b.style.setProperty('--i', i);
        b.innerHTML = `<span class="ans-ic">${icon(a.icon)}</span><span class="ans-txt"><strong></strong><small></small></span><span class="ans-tick" aria-hidden="true">✓</span>`;
        b.querySelector('strong').textContent = a.label;
        b.querySelector('small').textContent = a.sub || '';
        b.addEventListener('click', () => {
          if (locked) return;
          locked = true;
          box.classList.add('has-choice');
          b.classList.add('selected');
          b.setAttribute('aria-pressed', 'true');
          lock.innerHTML = `<span class="li-badge">✓</span><span><b>Locked in:</b> <span class="li-ans"></span><small>Starting the video…</small></span><i class="li-bar"></i>`;
          lock.querySelector('.li-ans').textContent = a.label;
          lock.classList.remove('hidden');
          askTimer = setTimeout(() => {
            if (!question.classList.contains('hidden')) play(item);
          }, 1300);
        });
        box.append(b);
      });
      show(question);
    }

    function backQuestion() {
      clearTimeout(askTimer);
      if (lastView) {
        render(lastView.items, lastView.viewLevel, lastView.title, lastView.eyebrow, lastView.description, lastView.questionKey);
      } else {
        homeAgain();
      }
    }
  
    function play(item) {
      activeOption = item;
      document.getElementById('player-title').textContent =
        activeExperience.title + ' · ' + item.label;
      document.getElementById('player-code').textContent = item.code || '';
      error.classList.add('hidden');
  
      video.pause();
      video.muted = true;
      video.playsInline = true;
      video.removeAttribute('src');
      video.load();
      video.src = './videos/' + item.video;
  
      show(player);
      // Launch directly into full screen without changing device orientation
      enterFull();
  
      const p = video.play();
      if (p && p.catch) {
        p.catch(() => error.classList.remove('hidden'));
      }
    }
  
    function homeAgain() {
      clearTimeout(askTimer);
      exitFull();
      video.pause();
      video.removeAttribute('src');
      video.load();
      activeId = null;
      activeExperience = null;
      activeOption = null;
      lastView = null;
      show(home);
    }
  
    function backOptions() {
      if (activeId === 'infection' && level === 'cases') {
        render(
          activeExperience.options,
          'root',
          activeExperience.title,
          'SELECT A MODEL',
          activeExperience.description
        );
      } else {
        homeAgain();
      }
    }
  
    function backPlayer() {
      exitFull();
      video.pause();
      if (activeId === 'kpop') {
        homeAgain();
        return;
      }
      if (lastView) {
        render(
          lastView.items,
          lastView.viewLevel,
          lastView.title,
          lastView.eyebrow,
          lastView.description,
          lastView.questionKey
        );
      } else {
        homeAgain();
      }
    }
  
    async function enterFull() {
      // Pseudo-fullscreen is immediate and remains available if the browser blocks
      // the Fullscreen API (common in embedded previews and some Android browsers).
      frame.classList.add('pseudo-fullscreen');
      syncFull();
      try {
        if (!document.fullscreenElement && frame.requestFullscreen) {
          await frame.requestFullscreen({ navigationUI: 'hide' });
        } else if (!document.webkitFullscreenElement && frame.webkitRequestFullscreen) {
          frame.webkitRequestFullscreen();
        }
      } catch (e) {
        // Keep the CSS fullscreen fallback active.
      }
      syncFull();
    }

    async function exitFull() {
      frame.classList.remove('pseudo-fullscreen');
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        } else if (document.webkitFullscreenElement) {
          await document.webkitExitFullscreen();
        }
      } catch (e) {}
      syncFull();
    }
  
    function syncFull() {
      const f =
        !!document.fullscreenElement ||
        !!document.webkitFullscreenElement ||
        frame.classList.contains('pseudo-fullscreen');
      document.getElementById('fullscreen-button').textContent = f
        ? '↙ Minimize'
        : '⛶ Full screen';
      document.getElementById('minimize-button').classList.toggle('visible', f);
    }
  
    async function toggleFull() {
      if (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        frame.classList.contains('pseudo-fullscreen')
      ) {
        await exitFull();
      } else {
        await enterFull();
      }
    }
  
    document.querySelectorAll('[data-experience]').forEach((b) =>
      b.addEventListener('click', () => openExperience(b.dataset.experience))
    );
    document.getElementById('options-back').addEventListener('click', backOptions);
    document.getElementById('player-back').addEventListener('click', backPlayer);
    document.getElementById('question-back').addEventListener('click', backQuestion);
    document.getElementById('fullscreen-button').addEventListener('click', toggleFull);
    document.getElementById('minimize-button').addEventListener('click', toggleFull);
    document.addEventListener('fullscreenchange', syncFull);
    document.addEventListener('webkitfullscreenchange', syncFull);
    const updateViewport = () => document.documentElement.style.setProperty('--uccm-vh', `${window.visualViewport?.height || window.innerHeight}px`);
    window.addEventListener('resize', updateViewport, { passive: true });
    window.visualViewport?.addEventListener('resize', updateViewport, { passive: true });
    updateViewport();
    document.body.classList.add('is-home');
    video.addEventListener('ended', homeAgain);
    video.addEventListener('error', () => {
      if (activeOption) error.classList.remove('hidden');
    });
  
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }
  })();
  