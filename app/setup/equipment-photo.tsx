import { base } from '../../lib/content';

const descriptions = {
  generator: 'Portable petrol generator in an open courtyard',
  inverter: 'Wall-mounted home inverter with a status display',
  battery: 'Two home lithium batteries of different sizes',
  solar: 'Blue-black solar panels on a household roof',
} as const;

export function EquipmentPhoto({ type, compact = false }: { type: keyof typeof descriptions; compact?: boolean }) {
  const asset = base + '/equipment/' + type;
  return <a className="setup-photo" href={asset + '-2048.webp'} aria-label={'View full-size illustration: ' + descriptions[type]}>
    <img alt={descriptions[type]} src={asset + '-640.webp'}
      srcSet={asset + '-640.webp 640w, ' + asset + '-1280.webp 1280w, ' + asset + '-2048.webp 2048w'}
      sizes={compact ? '(max-width: 680px) 88vw, (max-width: 900px) 43vw, 300px' : '(max-width: 680px) 88vw, 465px'}
      width={2048} height={1365} loading="lazy" decoding="async" />
  </a>;
}
