// Apple media queries use portrait device dimensions in both orientations.
const devices = [
    [375, 667, 2],
    [375, 812, 3],
    [390, 844, 3],
    [393, 852, 3],
    [402, 874, 3],
    [414, 896, 2],
    [414, 896, 3],
    [428, 926, 3],
    [430, 932, 3],
    [440, 956, 3],
    [768, 1024, 2],
    [820, 1180, 2],
    [834, 1194, 2],
    [1024, 1366, 2],
] as const;

export const launchScreens = devices.flatMap(([w, h, ratio]) =>
    (['portrait', 'landscape'] as const).map((orientation) => {
        const width = (orientation === 'portrait' ? w : h) * ratio;
        const height = (orientation === 'portrait' ? h : w) * ratio;
        return {
            width,
            height,
            url: `/launch/${width}x${height}.png`,
            media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})`,
        };
    }),
);
