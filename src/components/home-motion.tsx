'use client';
import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const INTRO_KEY = 'bs-intro';

/** Inline script: decide before first paint whether the intro loader plays. */
export function IntroFlag() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `try{if(!sessionStorage.getItem('${INTRO_KEY}')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro')}catch(e){}`,
      }}
    />
  );
}

function splitWords(root: HTMLElement) {
  if (root.dataset.split) return;
  root.dataset.split = '1';
  const walk = (n: Node) => {
    [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        (c.textContent || '').split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t));
          else {
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = t;
            f.appendChild(s);
          }
        });
        c.replaceWith(f);
      } else walk(c);
    });
  };
  walk(root);
}

export default function HomeMotion() {
  // Layout effect + rendered first: GSAP pins must be reverted before React removes the pinned sections.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (s: string) => document.querySelector(s) as HTMLElement;
    const $$ = (s: string) => [...document.querySelectorAll(s)] as HTMLElement[];
    if (reduced) {
      html.classList.remove('intro');
      return;
    }
    const playIntro = html.classList.contains('intro');
    const lenisStop = setTimeout(() => playIntro && window.__lenis?.stop(), 0);
    splitWords($('#mani'));

    const ctx = gsap.context(() => {
      /* ---------- intro ---------- */
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.set('#hcopy .ln>span', { yPercent: 115 })
        .set('.obj', { opacity: 0, scale: 0.6, filter: 'blur(12px)' })
        .set(['.kick', '.hero-sub', '.scroll-hint'], { opacity: 0, y: 20 });
      let t0 = 0.1;
      if (playIntro) {
        const c = { v: 0 };
        tl.to('#lsq', { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0)
          .to('#lsq2', { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, 0.35)
          .to(c, { v: 100, duration: 1.4, ease: 'power2.inOut', onUpdate: () => void ($('#lc').textContent = String(Math.round(c.v))) }, 0)
          .to('#loader .in', { opacity: 0, y: -20, duration: 0.5, ease: 'power2.in' }, 1.5)
          .to('#loader .pane.a', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 1.75)
          .to('#loader .pane.b', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 1.9);
        t0 = 2.35;
      }
      tl.to('#hcopy .ln>span', { yPercent: 0, duration: 1.4, stagger: 0.12 }, t0)
        .to('.obj', { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, stagger: 0.08 }, t0 + 0.1)
        .to(['.kick', '.hero-sub'], { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, t0 + 0.35)
        .to('.scroll-hint', { opacity: 1, y: 0, duration: 1 }, t0 + 0.9)
        .add(() => {
          html.classList.remove('intro');
          try {
            sessionStorage.setItem(INTRO_KEY, '1');
          } catch {}
          window.__lenis?.start();
          ScrollTrigger.refresh();
        }, t0 + 0.2);

      const mm = gsap.matchMedia();

      /* ---------- hero ---------- */
      $$('.obj').forEach((o, i) =>
        gsap.to(o.firstElementChild, { y: '+=' + (14 + i * 4), rotation: i % 2 ? 3 : -3, duration: 3 + i * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }),
      );
      const objs = $$('.obj').map((o) => ({
        d: +(o.dataset.d || 1),
        x: gsap.quickTo(o, 'x', { duration: 1.2, ease: 'power3' }),
        y: gsap.quickTo(o, 'y', { duration: 1.2, ease: 'power3' }),
      }));
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / innerWidth - 0.5,
          ny = e.clientY / innerHeight - 0.5;
        objs.forEach(({ d, x, y }) => {
          x(-nx * 40 * d);
          y(-ny * 30 * d);
        });
      };
      addEventListener('pointermove', onMove);
      gsap
        .timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=130%', scrub: 1, pin: true, anticipatePin: 1 } })
        .to('#hcopy .l1', { scale: 1.5, yPercent: -30, opacity: 0, ease: 'power2.in' }, 0)
        .to('#hcopy .l2', { yPercent: -120, opacity: 0, ease: 'power2.in' }, 0)
        .to(['.kick', '.hero-sub', '.scroll-hint'], { opacity: 0, y: -40 }, 0)
        .to('.o-vr img', { yPercent: -18, scale: 1.15 }, 0)
        .to('.o-wave img', { xPercent: -25, yPercent: 20, ease: 'none' }, 0)
        .to('.o-cube img', { xPercent: -160, yPercent: -120, rotation: -50, scale: 1.4 }, 0)
        .to('.o-plane img', { xPercent: 220, yPercent: -170, rotation: 22, scale: 1.3 }, 0)
        .to('.o-sheets img', { xPercent: -200, yPercent: 140, rotation: 30 }, 0)
        .to('.o-rocket img', { xPercent: 150, yPercent: -260, rotation: -12 }, 0)
        .fromTo('#stage', { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(9% 5% 9% 5% round 44px)', ease: 'power1.inOut' }, 0.15)
        .to('#stage .grid', { scale: 1.3, opacity: 0.3 }, 0)
        .to('#stage', { opacity: 0, scale: 0.92, ease: 'power2.in' }, 0.7);

      /* ---------- marquee ---------- */
      const m1 = gsap.to('#m1', { xPercent: -50, repeat: -1, duration: 38, ease: 'none' });
      const m2 = gsap.fromTo('#m2', { xPercent: -50 }, { xPercent: 0, repeat: -1, duration: 38, ease: 'none' });
      const sk = gsap.quickTo('.mrow', 'skewX', { duration: 0.5, ease: 'power3' });
      ScrollTrigger.create({
        trigger: '#marq',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (s) => {
          const v = s.getVelocity();
          const boost = 1 + Math.min(Math.abs(v) / 250, 7);
          sk(gsap.utils.clamp(-12, 12, v / -160));
          m1.timeScale(boost * (v < 0 ? -1 : 1));
          m2.timeScale(boost * (v < 0 ? -1 : 1));
          gsap.to([m1, m2], { timeScale: v < 0 ? -1 : 1, duration: 1.2, overwrite: true, delay: 0.08 });
        },
      });
      gsap.from('#marq', { y: 120, opacity: 0, scrollTrigger: { trigger: '#marq', start: 'top bottom', end: 'top 60%', scrub: 1 } });

      /* ---------- manifesto ---------- */
      mm.add('(min-width: 861px)', () => {
        gsap
          .timeline({ scrollTrigger: { trigger: '#about', start: 'top top', end: '+=120%', scrub: 1, pin: true } })
          .to('.mani .w', { opacity: 1, stagger: 0.1, ease: 'none' }, 0)
          .fromTo('#aart img', { rotation: -12, scale: 0.8, y: 60 }, { rotation: 8, scale: 1.05, y: -30, ease: 'none' }, 0)
          .to('#aart .ring', { rotation: 180, ease: 'none' }, 0);
      });
      mm.add('(max-width: 860px)', () => {
        gsap.to('.mani .w', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#mani', start: 'top 80%', end: 'bottom 45%', scrub: 1 } });
      });
      gsap.to('#aart .r2', { rotation: -360, duration: 40, repeat: -1, ease: 'none' });
      gsap.from('.since>div', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.since', start: 'top 90%' } });

      /* ---------- services: horizontal (RTL → track moves right) ---------- */
      const track = $('#track');
      const D = () => Math.max(1, track.scrollWidth - innerWidth);
      const hz = gsap.timeline({
        scrollTrigger: { trigger: '#services', start: 'top top', end: () => '+=' + D(), scrub: 1, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      hz.fromTo(track, { x: 0 }, { x: () => D(), ease: 'none', duration: 1 }, 0);
      const vw = innerWidth,
        d = D();
      const P = (v: number) => gsap.utils.clamp(0, 1, v);
      $$('.panel:not(.intro)').forEach((p) => {
        const pr = p.getBoundingClientRect(),
          pw = pr.width;
        const e0 = P((0 - pr.right) / d),
          e1 = P((vw * 0.55 - pr.right) / d),
          center = P((vw / 2 - (pr.left + pw / 2)) / d),
          exit = P((vw - pr.left) / d);
        hz.fromTo(p.querySelector('.p-art img'), { rotation: -14, scale: 0.75, xPercent: -30 }, { rotation: 10, scale: 1.05, xPercent: 30, ease: 'none', duration: Math.max(0.01, exit - e0) }, e0);
        hz.fromTo(p.querySelectorAll('.p-txt>*, .p-txt li'), { x: -60, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.012, ease: 'power3.out', duration: Math.max(0.01, e1 - e0) }, e0);
        hz.fromTo(p, { rotateY: -12, scale: 0.92, transformPerspective: 1400 }, { rotateY: 0, scale: 1, ease: 'none', duration: Math.max(0.01, center - e0) }, e0);
      });

      /* ---------- work: stacked cards ---------- */
      const cards = $$('.wcard');
      cards.forEach((c, i) => {
        gsap.fromTo(c.querySelector('.browser'), { y: 80, rotateX: 18, scale: 0.9 }, { y: -20, rotateX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top 12%', scrub: true } });
        gsap.from(c.querySelectorAll('.w-info>*'), { y: 40, opacity: 0, stagger: 0.07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 60%' } });
        if (i < cards.length - 1)
          gsap.to(c, { scale: 0.9 - (cards.length - i) * 0.01, filter: 'brightness(.8)', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 70%', end: 'top 12%', scrub: true } });
      });

      /* ---------- process path ---------- */
      const proc = $('#proc'),
        svg = $('#psvg'),
        steps = $$('.step');
      const layout = () => {
        const W = proc.clientWidth,
          H = proc.clientHeight,
          n = steps.length,
          mob = W < 760;
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const pts: [number, number][] = [];
        for (let i = 0; i < n; i++) pts.push([mob ? W * 0.12 : i % 2 ? W * 0.3 : W * 0.7, H * (0.1 + (i * 0.8) / (n - 1))]);
        let dd = `M${pts[0][0]} 0 L${pts[0][0]} ${pts[0][1]}`;
        for (let i = 1; i < n; i++) {
          const [x0, y0] = pts[i - 1],
            [x1, y1] = pts[i],
            my = (y0 + y1) / 2;
          dd += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
        }
        dd += ` L${pts[n - 1][0]} ${H}`;
        $('#pbase').setAttribute('d', dd);
        $('#pdraw').setAttribute('d', dd);
        steps.forEach((s, i) => {
          const [x, y] = pts[i];
          s.style.top = y - 37 + 'px';
          if (mob) {
            s.style.left = x + 40 + 'px';
            s.style.width = W - x - 50 + 'px';
          } else {
            s.style.width = '';
            s.style.left = (i % 2 ? x + 70 : x - 70 - Math.min(420, W * 0.38)) + 'px';
          }
        });
        const L = (document.getElementById('pdraw') as unknown as SVGPathElement).getTotalLength();
        $('#pdraw').style.strokeDasharray = String(L);
        return L;
      };
      let L = layout();
      gsap
        .timeline({ scrollTrigger: { trigger: proc, start: 'top 55%', end: 'bottom 55%', scrub: 1.2, invalidateOnRefresh: true, onRefresh: () => void (L = layout()) } })
        .fromTo('#pdraw', { strokeDashoffset: () => L }, { strokeDashoffset: 0, ease: 'none' }, 0)
        .to('#plane', { motionPath: { path: '#pdraw', align: '#pdraw', alignOrigin: [0.5, 0.5], autoRotate: 90 }, ease: 'none' }, 0);
      steps.forEach((s) => {
        gsap.from(s.children, { y: 50, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 70%' } });
        gsap.from(s.querySelector('.n'), { scale: 0, rotation: -90, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: s, start: 'top 70%' } });
      });

      /* ---------- principles ---------- */
      gsap.from('.pc', { y: 120, rotateX: -25, opacity: 0, stagger: 0.12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.pgrid', start: 'top 85%' } });
      $$('.pc').forEach((c) => {
        const rx = gsap.quickTo(c, 'rotateX', { duration: 0.6, ease: 'power3' }),
          ry = gsap.quickTo(c, 'rotateY', { duration: 0.6, ease: 'power3' });
        c.addEventListener('pointermove', (e) => {
          const r = c.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width,
            y = (e.clientY - r.top) / r.height;
          ry((x - 0.5) * 18);
          rx((0.5 - y) * 14);
          c.style.setProperty('--mx', x * 100 + '%');
          c.style.setProperty('--my', y * 100 + '%');
        });
        c.addEventListener('pointerleave', () => {
          rx(0);
          ry(0);
        });
      });

      /* ---------- blog cards ---------- */
      gsap.from('#blog-latest .bcard', { y: 80, opacity: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#blog-latest .bgrid', start: 'top 85%' } });

      /* ---------- contact ---------- */
      gsap
        .timeline({ scrollTrigger: { trigger: '#contact', start: 'top 90%', end: 'center center', scrub: 1 } })
        .fromTo('#cbg', { clipPath: 'inset(10% 6% 0% 6% round 56px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0)
        .fromTo('#cst', { yPercent: 60, xPercent: -20, opacity: 0 }, { yPercent: 0, xPercent: 0, opacity: 0.95, ease: 'power2.out' }, 0)
        .fromTo('#cch', { yPercent: -100 }, { yPercent: 0, ease: 'power2.out' }, 0.1);
      gsap.from('.c-in p, .c-btns', { y: 30, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.c-in', start: 'top 70%' } });

      return () => removeEventListener('pointermove', onMove);
    });

    return () => {
      clearTimeout(lenisStop);
      ctx.revert();
      html.classList.remove('intro');
    };
  }, []);
  return null;
}
