// BoardUI (MIT, ver public/BoardUI-LICENSE.txt). Avatar y variante plana del
// selector, adaptados al CSS local para evitar estilos globales de Tailwind.
import type { HTMLAttributes } from 'react';
import { ToggleButton, ToggleButtonGroup, type ToggleButtonGroupProps } from 'react-aria-components';

interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string;
  alt?: string;
  initials?: string;
}

export function Avatar({ src, alt, initials, ...props }: AvatarProps) {
  return (
    <span {...props}>
      {src ? <img src={src} alt={alt ?? ''} decoding="async" /> : initials}
    </span>
  );
}

export function SegmentedControl(props: Omit<ToggleButtonGroupProps, 'selectionMode' | 'disallowEmptySelection'>) {
  return <ToggleButtonGroup selectionMode="single" disallowEmptySelection className="periodos" {...props} />;
}

export const SegmentedControlItem = ToggleButton;
