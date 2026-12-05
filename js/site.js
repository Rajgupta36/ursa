// Cubby text pages: a hairline under the top bar once the page scrolls.
(function () {
  var top = document.querySelector('.top');
  function onScroll() { top && top.classList.toggle('scrolled', window.scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
