// Comportamentos do site, sem bibliotecas externas.
(function () {
  'use strict';

  // Menu: ganha fundo sólido quando a página rola.
  var navbar = document.querySelector('.navbar-custom');
  function updateNavbar() {
    navbar.classList.toggle('top-nav-collapse', window.scrollY > 50);
  }
  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  // Menu no celular: abre e fecha pelo botão, fecha ao escolher um item.
  var toggle = navbar.querySelector('.navbar-toggle');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  toggle.addEventListener('click', function () {
    setMenu(!menu.classList.contains('open'));
  });
  navbar.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });

  // Página inicial: destaca no menu a seção que está na tela.
  var sections = document.querySelectorAll('body#page-top section[id]');
  function markCurrent() {
    var current = null;
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= 151) current = section.id;
    });
    // No fim da página, a última seção pode não chegar ao topo da tela.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1].id;
    }
    menu.querySelectorAll('li').forEach(function (item) {
      var link = item.querySelector('a');
      item.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }
  if (sections.length) {
    markCurrent();
    window.addEventListener('scroll', markCurrent, { passive: true });
  }

  // Frases do topo, digitadas letra a letra. As opções vêm do _config.yml.
  var options = window.introTyping;
  var intro = document.querySelector('.intro-text');
  if (!options || !intro || !options.lines.length) return;

  // As frases podem ter HTML: aqui só o texto interessa.
  var lines = options.lines.map(function (line) {
    return new DOMParser().parseFromString(line, 'text/html').body.textContent;
  });
  if (options.shuffle) {
    for (var i = lines.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var swap = lines[i];
      lines[i] = lines[j];
      lines[j] = swap;
    }
  }

  // Quem pediu menos movimento no sistema vê a primeira frase parada.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    intro.textContent = lines[0];
    return;
  }

  var cursor = document.createElement('span');
  cursor.className = 'typed-cursor';
  cursor.textContent = '|';
  cursor.setAttribute('aria-hidden', 'true');
  intro.textContent = '';
  intro.after(cursor);

  var index = 0;
  var rounds = 0;
  function type(length) {
    var line = lines[index];
    intro.textContent = line.slice(0, length);
    if (length < line.length) {
      setTimeout(type, options.typeSpeed + Math.random() * 70, length + 1);
      return;
    }
    if (index === lines.length - 1) {
      rounds++;
      if (!options.loop || (options.loopCount && rounds >= options.loopCount)) return;
    }
    setTimeout(erase, options.backDelay, line.length);
  }
  function erase(length) {
    intro.textContent = lines[index].slice(0, length);
    if (length > 0) {
      setTimeout(erase, 20, length - 1);
      return;
    }
    index = (index + 1) % lines.length;
    type(0);
  }
  setTimeout(type, options.startDelay, 0);
})();
