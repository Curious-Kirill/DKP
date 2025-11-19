import React from "react";
import { icons16, icons20, icons24 } from "./map";
import type { IconProps } from "./types";

export const Icon: React.FC<IconProps> = (props) => {
  const { color = "black" } = props;

  // Ветка для 16px
  if (props.size === 16) {
    const SvgIcon = icons16[props.name];
    if (!SvgIcon) {
      console.warn(`⚠️ Icon "${props.name}" (16) not found`);
      return null;
    }
    return <SvgIcon width={16} height={16} fill={color} />;
  }

  // Ветка для 20px
  if (props.size === 20) {
    const SvgIcon = icons20[props.name];
    if (!SvgIcon) {
      console.warn(`⚠️ Icon "${props.name}" (20) not found`);
      return null;
    }
    return <SvgIcon width={20} height={20} fill={color} />;
  }

  // Всё остальное — 24px (size === 24 или undefined)
  const SvgIcon = icons24[props.name];
  if (!SvgIcon) {
    console.warn(`⚠️ Icon "${props.name}" (24) not found`);
    return null;
  }
  return <SvgIcon width={24} height={24} fill={color} />;
};
