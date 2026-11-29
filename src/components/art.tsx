import { BASE_PATH } from '@/lib/types';
/* Decorative 3D glass/marble cutouts in /public/art. */
const SIZES: Record<string, [number, number]> = {"badge": [868, 1044], "badge_star": [768, 920], "bag": [960, 1068], "bell": [696, 816], "browser": [1208, 924], "bust_ai": [1000, 1104], "bust_phone": [1316, 1172], "cart": [1172, 1040], "chart": [1068, 888], "chat": [968, 876], "chess": [756, 1024], "cloud": [1064, 960], "cube": [836, 856], "dash": [1396, 980], "hand_cube": [1260, 1048], "key": [1092, 788], "magnifier": [980, 892], "notif": [792, 924], "phone": [852, 1020], "plane": [1156, 820], "robot": [1196, 904], "rocket": [1272, 1040], "shake": [1400, 702], "sheets": [1008, 836], "shield": [820, 952], "stairs": [1216, 1092], "statue": [1172, 1004], "vr": [784, 1048], "wave": [1400, 703]};

export function Art({ name, className, id, alt = '', eager }: { name: string; className?: string; id?: string; alt?: string; eager?: boolean }) {
  const [w, h] = SIZES[name] || [800, 800];
  // eslint-disable-next-line @next/next/no-img-element
  return <img id={id} className={className} src={`${BASE_PATH}/art/${name}.webp`} width={w} height={h} alt={alt} aria-hidden={alt ? undefined : true} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}
