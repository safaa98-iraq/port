import { test } from 'node:test';
import assert from 'node:assert/strict';
import { projects, categories, visibleProjects, publishedCategories } from '../src/data/projects.ts';
import { skills } from '../src/data/skills.ts';
import { localized } from '../src/data/types.ts';

test('production excludes every draft while development previews all records', () => {
  assert.deepEqual(visibleProjects(false).map(p => p.id), projects.filter(p => p.status === 'published').sort((a,b) => a.order-b.order).map(p => p.id));
  assert.equal(visibleProjects(true).length, projects.length);
  assert.deepEqual(publishedCategories(), [...new Set(visibleProjects(false).map(p => p.category))]);
});
test('project records have unique safe routes and declared categories', () => {
  assert.equal(new Set(projects.map(p => p.slug)).size, projects.length);
  for (const project of projects) {
    assert.match(project.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(categories[project.category]);
    assert.ok(project.summary.en);
    assert.ok(project.summary.ar);
    for (const image of [...(project.coverImage ? [project.coverImage] : []), ...project.gallery]) {
      assert.ok(image.src && image.alt.en && image.width > 0 && image.height > 0);
    }
    for (const url of [project.liveUrl, project.githubUrl].filter(Boolean)) assert.match(url!, /^https?:\/\//);
  }
});
test('skills can be managed individually and localization has a readable fallback', () => {
  assert.equal(new Set(skills.map(s => s.id)).size, skills.length);
  assert.equal(localized({ en: 'Fallback' }, 'ar'), 'Fallback');
  assert.equal(localized({ en: 'English', ar: 'العربية' }, 'ar'), 'العربية');
});
