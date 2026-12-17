// A repeatable shuffle, so the skyline and windows come out the same on every build.
export const seeded = (seed: number): (() => number) => {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
};
export const byOrder = <T extends { data: { order: number } }>(items: T[]): T[] => [...items].sort((a, b) => a.data.order - b.data.order);
