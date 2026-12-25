/** A picture by name: the 3D clay version, or the flat drawing when 3D pictures are off. */
import type { Motion } from '../content/types';
import { Illustration } from '../illustrations';
import { PICS } from '../illustrations/pics';
import { useSettings } from '../state/settings';

interface Props {
  name: string;
  label?: string;
  animate?: boolean;
  mode?: 'once' | 'loop';
  motion?: Motion;
  fallbackText?: string;
}

export function Pic({ name, label, ...rest }: Props) {
  const clay = useSettings((s) => s.settings.pictures3d) && PICS.has(name);
  if (clay)
    return (
      <img
        className={`pic3d${rest.animate ? ' hop' : ''}`}
        src={`./pics/${name}.webp`}
        alt={label ?? ''}
        width={256}
        height={256}
        draggable={false}
        decoding="async"
      />
    );
  return <Illustration name={name} label={label} {...rest} />;
}
