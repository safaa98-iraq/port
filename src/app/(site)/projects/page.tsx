import { GridCard } from '@/components/project-card';
import { Art } from '@/components/art';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { getSettings, listProjects } from '@/lib/content';
import { pageMetadata, abs, JsonLd } from '@/lib/seo';

export function generateMetadata() {
  const s = getSettings();
  return pageMetadata({
    title: 'أعمالنا: متاجر ومواقع وأنظمة نفذناها',
    description: `مشاريع صمّمتها وبنتها ${s.site_name}: متاجر إلكترونية، ومواقع شركات ومؤسسات، وأنظمة ولوحات تحكم.`,
    path: '/projects',
  });
}

export default function ProjectsPage() {
  const projects = listProjects({ published: true });
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs items={[{ name: 'الرئيسية', path: '/' }, { name: 'أعمالنا', path: '/projects' }]} />
          <h1 className="split-l">
            <span className="ln">
              <span>أعمالنا</span>
            </span>
          </h1>
          <p className="lead reveal">متاجر إلكترونية، ومواقع شركات، وأنظمة إدارة صمّمناها وبنيناها من الفكرة إلى الإطلاق.</p>
        </div>
        <Art name="browser" className="ph-art a1" eager />
        <Art name="cube" className="ph-art a2" eager />
      </section>
      <section className="wrap pgrid-list">
        {projects.length ? projects.map((p) => <GridCard key={p.id} p={p} />) : <p className="empty">لا توجد مشاريع منشورة بعد.</p>}
      </section>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'أعمالنا',
          url: abs('/projects'),
          hasPart: projects.map((p) => ({ '@type': 'CreativeWork', name: p.title, url: abs(`/projects/${p.slug}`) })),
        }}
      />
    </>
  );
}
