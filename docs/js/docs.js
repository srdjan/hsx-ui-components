/**
 * hsx-ui Documentation Scripts
 *
 * Minimal vanilla JS for:
 * - Copy to clipboard functionality
 * - Demo control synchronization
 * - Smooth scroll for anchor links
 */

(function () {
  'use strict';

  // Copy to clipboard
  document.querySelectorAll('[data-copy-btn]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();

      var panel = btn.closest('[data-code-panel]');
      var code = panel.querySelector('code');
      if (!code) return;

      navigator.clipboard.writeText(code.textContent).then(function () {
        btn.textContent = 'Copied!';
        btn.setAttribute('data-copied', '');
        setTimeout(function () {
          btn.textContent = 'Copy';
          btn.removeAttribute('data-copied');
        }, 2000);
      });
    });
  });

  // Demo controls sync: toggle data attributes on target element
  document.querySelectorAll('[data-demo-controls]').forEach(function (controls) {
    var container = controls.closest('[data-demo-container]');
    var stage = container.querySelector('[data-demo-stage]');

    controls.querySelectorAll('input, select').forEach(function (input) {
      input.addEventListener('change', function () {
        var targetSelector = input.dataset.target || '[data-card], [data-column], [data-btn]';
        var target = stage.querySelector(targetSelector);
        if (!target) return;

        var attr = input.dataset.attr || 'data-' + input.name;

        if (input.type === 'checkbox') {
          target.toggleAttribute(attr, input.checked);
        } else if (input.type === 'radio' || input.tagName === 'SELECT') {
          if (input.value === 'none' || input.value === '') {
            target.removeAttribute(attr);
          } else {
            target.setAttribute(attr, input.value);
          }
        }
      });
    });
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        history.pushState(null, '', targetId);
      }
    });
  });

  // Update "On This Page" active state on scroll
  var tocLinks = document.querySelectorAll('[data-on-this-page] a');
  if (tocLinks.length) {
    var sections = [];
    tocLinks.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      if (section) sections.push({ id: id, el: section, link: link });
    });

    function updateActiveSection() {
      var scrollPos = window.scrollY + 100;
      var current = null;

      sections.forEach(function (s) {
        if (s.el.offsetTop <= scrollPos) current = s;
      });

      tocLinks.forEach(function (l) { l.removeAttribute('aria-current'); });
      if (current) current.link.setAttribute('aria-current', 'true');
    }

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();
  }
})();
