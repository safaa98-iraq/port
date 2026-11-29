'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis | null;
  }
}

const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Site-wide motion: smooth scroll, cursor, magnetic buttons, header, reveals. */
export default function SiteMotion() {
  const pathname = usePathname();

  // once: smooth scroll + cursor + header
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const hdr = document.getElementById('hdr');
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      hdr?.classList.toggle('hide', y > lastY && y > 200);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href);
      if (url.pathname !== window.location.pathname || !url.hash) return;
      const t = document.querySelector(decodeURIComponent(url.hash));
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t as HTMLElement, { duration: 1.6, easing: (x: number) => 1 - Math.pow(1 - x, 4) });
      history.replaceState(null, '', url.hash);
    };
    document.addEventListener('click', onClick);

    let cleanupCursor = () => {};
    if (matchMedia('(hover: hover)').matches) {
      const cur = document.querySelector('.cur') as HTMLElement;
      const ring = document.querySelector('.cur-r') as HTMLElement;
      const qx = gsap.quickTo(cur, 'x', { duration: 0.12 }),
        qy = gsap.quickTo(cur, 'y', { duration: 0.12 }),
        rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }),
        ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
      const move = (e: PointerEvent) => {
        qx(e.clientX);
        qy(e.clientY);
        rx(e.clientX);
        ry(e.clientY);
      };
      const over = (e: Event) => {
        const el = e.target as HTMLElement;
        const card = el.closest('.wcard, .pcard, .bcard');
        const link = el.closest('a, button');
        const big = !!card && (!link || link.closest('.pcard-shot, .bcard-shot') !== null);
        ring.classList.toggle('big', big);
        ring.textContent = big ? 'عرض' : '';
      };
      addEventListener('pointermove', move);
      document.addEventListener('pointerover', over);
      cleanupCursor = () => {
        removeEventListener('pointermove', move);
        document.removeEventListener('pointerover', over);
      };
    }
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = null;
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onClick);
      cleanupCursor();
    };
  }, []);

  // per page: reveals, headings, magnetic buttons, footer
  useEffect(() => {
    if (!window.location.hash) window.__lenis?.scrollTo(0, { immediate: true });
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.split-l').forEach((h) =>
        gsap.from(h.querySelectorAll('.ln>span'), {
          yPercent: 110,
          rotate: 3,
          duration: 1.3,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: h, start: 'top 88%' },
        }),
      );
      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) =>
        gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }),
      );
      const fb = document.getElementById('fbig');
      if (fb)
        gsap.fromTo(fb, { xPercent: -25 }, { xPercent: 5, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    });
    const offs: (() => void)[] = [];
    if (matchMedia('(hover: hover)').matches)
      document.querySelectorAll<HTMLElement>('.mag').forEach((b) => {
        const x = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1,.4)' }),
          y = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1,.4)' });
        const mv = (e: PointerEvent) => {
          const r = b.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.35);
          y((e.clientY - r.top - r.height / 2) * 0.45);
        };
        const lv = () => {
          x(0);
          y(0);
        };
        b.addEventListener('pointermove', mv);
        b.addEventListener('pointerleave', lv);
        offs.push(() => {
          b.removeEventListener('pointermove', mv);
          b.removeEventListener('pointerleave', lv);
        });
      });
    const t = setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => {
      clearTimeout(t);
      ctx.revert();
      offs.forEach((f) => f());
    };
  }, [pathname]);

  return null;
}
