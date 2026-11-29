import { getSettings, listPosts, listProjects } from '@/lib/repo';
import { abs } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export function GET() {
  const s = getSettings();
  const lines = [
    `# ${s.site_name} ${s.site_tagline}`,
    '',
    `> ${s.site_description}`,
    '',
    '## الخدمات',
    '- المتاجر الإلكترونية: عرض المنتجات، سلة وطلب مباشر، لوحة تحكم للطلبات والمخزون.',
    '- مواقع الشركات: هوية بصرية، سرعة وتجاوب مع الهاتف، صفحات خدمات وتواصل.',
    '- الأنظمة ولوحات التحكم: تقارير، صلاحيات مستخدمين، ويب وتطبيق هاتف.',
    '- حلول الذكاء الاصطناعي: ردود آلية، تلخيص وتصنيف البيانات، أتمتة المهام.',
    '',
    '## الأعمال',
    ...listProjects({ published: true }).map((p) => `- [${p.title}](${abs(`/projects/${p.slug}`)}): ${p.summary}`),
    '',
    '## المدونة',
    ...listPosts({ published: true, limit: 100 })
      .filter((p) => !p.noindex)
      .map((p) => `- [${p.title}](${abs(`/blog/${p.slug}`)}): ${p.excerpt}`),
    '',
    '## التواصل',
    ...[s.instagram && `- إنستغرام: ${s.instagram}`, s.email && `- البريد: ${s.email}`, s.whatsapp && `- واتساب: ${s.whatsapp}`].filter(Boolean),
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
