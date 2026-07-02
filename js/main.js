(function () {
  'use strict';

  var HOURS = {
    0: null,
    1: [{ open: 9, close: 14.5 }, { open: 19, close: 22 }],
    2: [{ open: 9, close: 14.5 }, { open: 19, close: 22 }],
    3: [{ open: 9, close: 14.5 }, { open: 19, close: 22 }],
    4: [{ open: 9, close: 14.5 }, { open: 19, close: 22 }],
    5: [{ open: 9, close: 14.5 }, { open: 19, close: 22 }],
    6: [{ open: 9, close: 14.5 }, { open: 19, close: 22 }]
  };

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatSlot(slot) {
    var openH = Math.floor(slot.open);
    var openM = slot.open % 1 ? '30' : '00';
    var closeH = Math.floor(slot.close);
    var closeM = slot.close % 1 ? '30' : '00';
    return pad(openH) + 'h' + openM + ' – ' + pad(closeH) + 'h' + closeM;
  }

  function getParisNow() {
    var parts = new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false
    }).formatToParts(new Date());

    var dayMap = { dim: 0, lun: 1, mar: 2, mer: 3, jeu: 4, ven: 5, sam: 6 };
    var day = 0;
    var hour = 0;
    var minute = 0;

    parts.forEach(function (p) {
      if (p.type === 'weekday') day = dayMap[p.value.slice(0, 3).toLowerCase()] ?? 0;
      if (p.type === 'hour') hour = parseInt(p.value, 10);
      if (p.type === 'minute') minute = parseInt(p.value, 10);
    });

    return { day: day, decimal: hour + minute / 60 };
  }

  function getOpenStatus() {
    var now = getParisNow();
    var slots = HOURS[now.day];

    if (!slots) {
      return { open: false, label: 'Fermé aujourd\'hui', detail: 'Ouverture demain à 09h00' };
    }

    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      if (now.decimal >= slot.open && now.decimal < slot.close) {
        return {
          open: true,
          label: 'Ouvert maintenant',
          detail: 'Ferme à ' + pad(Math.floor(slot.close)) + 'h' + (slot.close % 1 ? '30' : '00')
        };
      }
      if (now.decimal < slot.open) {
        return {
          open: false,
          label: 'Fermé',
          detail: 'Ouvre à ' + pad(Math.floor(slot.open)) + 'h' + (slot.open % 1 ? '30' : '00')
        };
      }
    }

    var next = slots.length ? null : HOURS[(now.day + 1) % 7];
    if (!next) {
      for (var d = 1; d <= 7; d++) {
        var idx = (now.day + d) % 7;
        if (HOURS[idx]) {
          next = HOURS[idx];
          break;
        }
      }
    }

    return {
      open: false,
      label: 'Fermé',
      detail: next ? 'Prochaine ouverture : ' + formatSlot(next[0]) : 'Réservation par téléphone'
    };
  }

  function initStatus() {
    var status = getOpenStatus();
    var els = document.querySelectorAll('[data-open-status]');
    els.forEach(function (el) {
      el.textContent = status.label;
      el.classList.toggle('is-open', status.open);
      el.classList.toggle('is-closed', !status.open);
    });

    var details = document.querySelectorAll('[data-open-detail]');
    details.forEach(function (el) {
      el.textContent = status.detail;
    });
  }

  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var panel = document.querySelector('.nav-mobile');
    var overlay = document.querySelector('.nav-overlay');
    if (!toggle || !panel) return;

    function setOpen(open) {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      panel.hidden = !open;
      if (overlay) overlay.hidden = !open;
    }

    toggle.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('nav-open'));
    });

    if (overlay) {
      overlay.addEventListener('click', function () { setOpen(false); });
    }

    panel.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setOpen(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  initStatus();
  initNav();
})();
