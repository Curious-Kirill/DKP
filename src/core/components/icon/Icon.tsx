
// AUTO-GENERATED — DO NOT EDIT MANUALLY
import React from 'react';
import { iconMap } from './iconMap';
import { IconName, IconSize } from './types';

type IconComponent = React.FC<{ color?: string }>;
type IconSizeMap = Partial<Record<IconSize, IconComponent>>;

export const Icon = ({
  name,
  size = 24,
  color = '#000',
}: {
  name: IconName;
  size?: IconSize;
  color?: string;
}) => {
  const iconEntry = iconMap[name] as IconSizeMap;
  const Component = iconEntry[size] || iconEntry[24] || iconEntry[20] || iconEntry[16];

  if (!Component) return null;

  return <Component color={color} />;
};
