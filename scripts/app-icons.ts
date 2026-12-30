import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { launchScreens } from '../lib/launch-screens';

// Trace the K separately so the neighbouring flame and R don't bleed into small icons.
const logo = sharp('assets/images/krunchy-palace-logo.png');
const gold = '#fed301';
const k = `<path fill="#ab0101" d="M8 34Q3 30 12 26L58 11Q69 8 66 18L53 59L105 7Q113 0 128 6Q137 10 129 19L83 66L116 107Q122 114 113 118L92 127Q85 130 81 124L54 88L44 117Q43 121 38 123L12 129Q2 131 5 121L22 46Q24 41 18 39Z"/>`;
const hat = `<path fill="white" stroke="#260a09" stroke-width="10" d="M42 174L62 126C-13 133 -6 1 89 36C126 -21 204 4 219 49C297 46 304 161 219 155L214 194Q132 143 42 174Z"/>
<path fill="#260a09" d="M83 36Q73 57 91 79Q86 58 95 34ZM212 46Q226 74 209 101Q239 80 224 47ZM67 78Q72 119 139 119Q201 160 235 99C204 135 140 128 128 78Q123 97 130 109Q82 112 67 78Z"/>`;

async function icon(size: number, maskable = false, square = false) {
    const small = size <= 32;
    const width = small ? 392 : maskable ? 250 : 305;
    const x = 256 - width * (small ? 0.5 : 0.56);
    const y = small ? 66 : maskable ? 163 : 145;
    const svg = `<svg width="1024" height="1024" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
      <rect width="512" height="512" rx="${maskable || square ? 0 : 112}" fill="${gold}"/>
      <g transform="translate(${x} ${y}) scale(${width / 136})">${k}</g>
      ${small ? '' : `<g transform="translate(254 ${maskable ? 89 : 56}) scale(${maskable ? 0.54 : 0.68})">${hat}</g>`}
    </svg>`;
    return sharp(Buffer.from(svg)).resize(size).png({ palette: true }).toBuffer();
}

await mkdir('public/icons', { recursive: true });
for (const size of [192, 512]) {
    await writeFile(`public/icons/palace-${size}.png`, await icon(size));
}
await writeFile('public/icons/palace-maskable.png', await icon(512, true));
await writeFile('app/apple-icon.png', await icon(180, false, true));
await writeFile('app/icon.png', await icon(32));

// ICO directory followed by PNG frames, little-endian per the Windows format.
const sizes = [16, 32, 48];
const frames = await Promise.all(sizes.map((size) => icon(size)));
const header = Buffer.alloc(6 + 16 * frames.length);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(frames.length, 4);
let offset = header.length;
frames.forEach((frame, i) => {
    const entry = 6 + 16 * i;
    header[entry] = header[entry + 1] = sizes[i];
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(frame.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += frame.length;
});
await writeFile('app/favicon.ico', Buffer.concat([header, ...frames]));

await mkdir('public/launch', { recursive: true });
for (const { width, height, url } of launchScreens) {
    const mark = await logo
        .clone()
        .resize(Math.min(Math.round(Math.min(width, height) * 0.6), 850))
        .png()
        .toBuffer();
    await sharp({ create: { width, height, channels: 3, background: '#f4efe3' } })
        .composite([{ input: mark, gravity: 'center' }])
        .png({ palette: true, colours: 128, dither: 0 })
        .toFile(`public${url}`);
}
