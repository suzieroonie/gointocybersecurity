export const byOrder = <T extends { data: { order: number } }>(items: T[]): T[] => [...items].sort((a, b) => a.data.order - b.data.order);
