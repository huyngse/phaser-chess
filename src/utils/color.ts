export const darkenColor = (hex: number, factor: number) => {
    const r = ((hex >> 16) & 0xff) * factor;
    const g = ((hex >> 8) & 0xff) * factor;
    const b = (hex & 0xff) * factor;
    return (Math.round(r) << 16) + (Math.round(g) << 8) + Math.round(b);
};