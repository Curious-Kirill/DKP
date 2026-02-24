
// AUTO-GENERATED — DO NOT EDIT MANUALLY
import React from 'react';
import { iconMap } from './iconMap';
import { IconName, IconSize } from './types';

export const Icon = ({
  name,
  size = 24,
  color = '#000',
}: {
  name: IconName;
  size?: IconSize;
  color?: string;
}) => {
  const entry =
    iconMap[name][size] ||
    iconMap[name]['24'] ||
    iconMap[name]['20'] ||
    iconMap[name]['16'];

  if (!entry) return null;

  const Component = entry;
  return <Component color={color} />;
};
