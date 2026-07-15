export const BREAKPOINTS = {
  tablet: 768,
  desktop: 1440,
} as const;

export const MEDIA_TABLET_UP = `(min-width: ${BREAKPOINTS.tablet}px)`;
export const MEDIA_DESKTOP_UP = `(min-width: ${BREAKPOINTS.desktop}px)`;
