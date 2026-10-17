# Skill icons

The toolkit uses 16 local SVG symbols from [Simple Icons](https://github.com/simple-icons/simple-icons), version 16.35.0, distributed under CC0-1.0. See the upstream [disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md) for brand-specific information. Brand names and marks belong to their respective owners.

The sprite is `public/images/skills/icons.svg`. `src/data/skills.ts` maps skill names to symbol IDs through the optional `icon` field. The `SkillIcon` component renders them with `currentColor`, so they follow the portfolio’s monochrome palette. The adjacent labels remain accessible; the decorative SVGs are hidden from screen readers.

The icons load from one local file, with no CDN requests or added runtime dependencies. To regenerate the sprite, unpack the selected upstream SVGs into `artifacts/simple-icons/package/icons/` and run `node scripts/prepare-skill-icons.mjs`.
