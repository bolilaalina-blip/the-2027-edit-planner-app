/** The device asks for less movement. */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
