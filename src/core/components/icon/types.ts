import { icons16, icons20, icons24 } from "./map";

export type IconName16 = keyof typeof icons16;
export type IconName20 = keyof typeof icons20;
export type IconName24 = keyof typeof icons24;

export type IconName = IconName16 | IconName20 | IconName24;

export type IconSize = 16 | 20 | 24;

// Дискриминирующее объединение по size
export type IconProps =
  | {
      size: 16;
      name: IconName16;
      color?: string;
    }
  | {
      size: 20;
      name: IconName20;
      color?: string;
    }
  | {
      // size опционален → по умолчанию 24
      size?: 24 | undefined;
      name: IconName24;
      color?: string;
    };