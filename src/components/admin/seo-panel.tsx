'use client';
import { analyzeSeo, effectiveDescription, effectiveTitle, type SeoInput } from '@/lib/seo-check';
import { truncate } from '@/lib/text';

export function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const r = size / 2 - 6;
  const c = 2 * Math.PI * r;
  const col = score >= 80 ? '#16A34A' : score >= 55 ? '#F59E0B' : '#DC2626';
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ring" aria-label={`درجة السيو ${score} من 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E5ECF7" strokeWidth="6" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={col}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - score / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" fontSize={size / 3.6} fontWeight="800" fill={col}>
        {score}
      </text>
    </svg>
  );
}

export function SeoPanel({ input, path, siteUrl }: { input: SeoInput; path: string; siteUrl: string }) {
  const { score, checks } = analyzeSeo(input);
  const title = effectiveTitle(input);
  const desc = effectiveDescription(input);
  const bad = checks.filter((c) => c.status !== 'good');
  const good = checks.filter((c) => c.status === 'good');
  return (
    <div className="seo">
      <div className="seo-head">
        <ScoreRing score={score} />
        <div>
          <b>تحسين محركات البحث</b>
          <small>{score >= 80 ? 'ممتاز، جاهز للنشر' : score >= 55 ? 'جيد، ويمكن تحسينه' : 'يحتاج تحسيناً قبل النشر'}</small>
        </div>
      </div>
      <div className="serp" aria-label="معاينة نتيجة البحث">
        <span className="serp-url" dir="ltr">
          {siteUrl.replace(/^https?:\/\//, '')}
          {decodeURIComponent(path)}
        </span>
        <span className="serp-title">{truncate(title, 62)}</span>
        <span className="serp-desc">{truncate(desc, 160)}</span>
      </div>
      <ul className="checks">
        {[...bad, ...good].map((c) => (
          <li key={c.id} className={c.status}>
            <i aria-hidden="true" />
            <div>
              <span>{c.label}</span>
              {c.hint && c.status !== 'good' && <small>{c.hint}</small>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
