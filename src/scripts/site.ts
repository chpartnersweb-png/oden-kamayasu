import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);

const header = document.querySelector('#site-header');
const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 12);
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('pageshow', updateHeader);
updateHeader();

const mobileNav = document.querySelector<HTMLDetailsElement>('.mobile-nav');
const mobileSummary = mobileNav?.querySelector('summary');

mobileNav?.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;

  mobileNav.open = false;
  const heading = document.querySelector<HTMLElement>(`${link.hash} h2`);
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !mobileNav?.open) return;
  mobileNav.open = false;
  mobileSummary?.focus();
});

document.addEventListener('click', (event) => {
  if (mobileNav?.open && event.target instanceof Node && !mobileNav.contains(event.target)) {
    mobileNav.open = false;
  }
});

const motion = gsap.matchMedia();

motion.add('(prefers-reduced-motion: no-preference)', () => {
  if (window.scrollY < 12 && !location.hash) {
    gsap.from('[data-hero-motion]', {
      opacity: 0,
      y: 12,
      duration: 0.55,
      stagger: 0.1,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
    });
  }

  gsap.utils.toArray<HTMLElement>('[data-reveal], [data-dish-reveal]').forEach((element) => {
    // Leave content in its final state when the page or a fragment opens at this section.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.86) return;

    const isDish = element.hasAttribute('data-dish-reveal');
    gsap.from(element, {
      opacity: 0.65,
      y: 15,
      duration: 0.5,
      delay: isDish ? 0.07 * gsap.utils.toArray('[data-dish-reveal]').indexOf(element) : 0,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: element, start: 'top 87%', once: true },
    });
  });
});

motion.add('(min-width: 851px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
  const heroContent = document.querySelector('.hero-content');
  const lenis = new Lenis({
    smoothWheel: true,
    syncTouch: false,
    prevent: (element) => element === heroContent && element.scrollHeight > element.clientHeight,
  });
  const tick = (seconds: number) => lenis.raf(seconds * 1000);

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
});
