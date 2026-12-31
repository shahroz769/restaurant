// Fast ThumbHash-to-PNG data URI decoder tailored for smooth blurred placeholders.
// Precomputes DCT cosine tables once per axis and emits 3-byte RGB PNGs when opaque
// (25% smaller and faster than RGBA), eliminating low-res Mach banding on large previews.

const CRC_TABLE = new Int32Array([
    0, 498536548, 997073096, 651767980, 0x76dc4190, 0x6b6b51f4, 0x4db26158, 0x5005713c,
    -306674912, -0xff06cbc, -690576408, -882789492, -0x649b3d50, -0x792c2d2c, -0x5ff51d88,
    -0x42420de4,
]);

function decodeBase64(input: string) {
    const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
    const binary = globalThis.atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

function encodeBase64(bytes: Uint8Array) {
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) {
        binary += String.fromCharCode.apply(
            null,
            bytes.subarray(i, i + 0x8000) as unknown as number[],
        );
    }
    return globalThis.btoa(binary);
}

function crc32(bytes: Uint8Array, start: number, end: number) {
    let c = -1;
    for (let i = start; i < end; i++) {
        c ^= bytes[i];
        c = (c >>> 4) ^ CRC_TABLE[c & 15];
        c = (c >>> 4) ^ CRC_TABLE[c & 15];
    }
    c = ~c;
    bytes[end] = c >>> 24;
    bytes[end + 1] = (c >>> 16) & 255;
    bytes[end + 2] = (c >>> 8) & 255;
    bytes[end + 3] = c & 255;
}

function pixelsToPngDataUri(w: number, h: number, pixels: Uint8Array, hasAlpha: boolean) {
    const channels = hasAlpha ? 4 : 3;
    const colorType = hasAlpha ? 6 : 2;
    const row = w * channels + 1;
    const idat = 6 + h * (5 + row);
    const total = 41 + idat + 16;
    const bytes = new Uint8Array(total);

    // PNG signature + IHDR chunk
    bytes.set(
        [
            137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, w >> 8, w & 255,
            0, 0, h >> 8, h & 255, 8, colorType, 0, 0, 0, 0, 0, 0, 0, (idat >>> 24) & 255,
            (idat >>> 16) & 255, (idat >>> 8) & 255, idat & 255, 73, 68, 65, 84, 120, 1,
        ],
        0,
    );

    // Uncompressed DEFLATE blocks + Adler-32 checksum
    let pos = 43;
    let a = 1;
    let b = 0;
    const rowBytes = row - 1;
    for (let y = 0, i = 0; y < h; y++) {
        bytes[pos++] = y + 1 < h ? 0 : 1;
        bytes[pos++] = row & 255;
        bytes[pos++] = row >> 8;
        bytes[pos++] = ~row & 255;
        bytes[pos++] = (row >> 8) ^ 255;
        bytes[pos++] = 0;
        b = (b + a) % 65521;
        const end = i + rowBytes;
        while (i < end) {
            const u = pixels[i++];
            bytes[pos++] = u;
            a += u;
            b += a;
        }
        a %= 65521;
        b %= 65521;
    }

    bytes[pos++] = (b >>> 8) & 255;
    bytes[pos++] = b & 255;
    bytes[pos++] = (a >>> 8) & 255;
    bytes[pos++] = a & 255;
    // Skip 4 bytes for IDAT CRC (filled below), then write IEND chunk
    pos += 4;
    bytes.set([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130], pos);

    crc32(bytes, 12, 29);
    crc32(bytes, 37, 41 + idat);
    return `data:image/png;base64,${encodeBase64(bytes)}`;
}

export function fastThumbHashToDataUri(base64: string, maxSize = 24) {
    const hash = decodeBase64(base64);
    const { PI, min, max, cos, round } = Math;
    const header24 = hash[0] | (hash[1] << 8) | (hash[2] << 16);
    const header16 = hash[3] | (hash[4] << 8);
    const l_dc = (header24 & 63) / 63;
    const p_dc = ((header24 >> 6) & 63) / 31.5 - 1;
    const q_dc = ((header24 >> 12) & 63) / 31.5 - 1;
    const l_scale = ((header24 >> 18) & 31) / 31;
    const hasAlpha = header24 >> 23;
    const p_scale = ((header16 >> 3) & 63) / 63;
    const q_scale = ((header16 >> 9) & 63) / 63;
    const isLandscape = header16 >> 15;
    const lx = max(3, isLandscape ? (hasAlpha ? 5 : 7) : header16 & 7);
    const ly = max(3, isLandscape ? header16 & 7 : hasAlpha ? 5 : 7);
    const a_dc = hasAlpha ? (hash[5] & 15) / 15 : 1;
    const a_scale = (hash[5] >> 4) / 15;
    const ac_start = hasAlpha ? 6 : 5;
    let ac_index = 0;

    const decodeChannel = (nx: number, ny: number, scale: number) => {
        const ac: number[] = [];
        for (let cy = 0; cy < ny; cy++) {
            for (let cx = cy ? 0 : 1; cx * ny < nx * (ny - cy); cx++) {
                ac.push(
                    (((hash[ac_start + (ac_index >> 1)] >> ((ac_index++ & 1) << 2)) & 15) / 7.5 -
                        1) *
                        scale,
                );
            }
        }
        return ac;
    };

    const l_ac = decodeChannel(lx, ly, l_scale);
    const p_ac = decodeChannel(3, 3, p_scale * 1.25);
    const q_ac = decodeChannel(3, 3, q_scale * 1.25);
    const a_ac = hasAlpha ? decodeChannel(5, 5, a_scale) : null;

    const ratio = lx / ly;
    const w = max(2, round(ratio > 1 ? maxSize : maxSize * ratio));
    const h = max(2, round(ratio > 1 ? maxSize / ratio : maxSize));
    const maxCosX = max(lx, hasAlpha ? 5 : 3);
    const maxCosY = max(ly, hasAlpha ? 5 : 3);

    // Precompute cosine tables once per axis instead of inside every pixel iteration.
    const cosX = new Float32Array(w * maxCosX);
    const cosY = new Float32Array(h * maxCosY);
    for (let x = 0; x < w; x++) {
        const base = x * maxCosX;
        const k = (PI / w) * (x + 0.5);
        for (let cx = 0; cx < maxCosX; cx++) cosX[base + cx] = cos(k * cx);
    }
    for (let y = 0; y < h; y++) {
        const base = y * maxCosY;
        const k = (PI / h) * (y + 0.5);
        for (let cy = 0; cy < maxCosY; cy++) cosY[base + cy] = cos(k * cy) * 2;
    }

    const channels = hasAlpha ? 4 : 3;
    const pixels = new Uint8Array(w * h * channels);
    for (let y = 0, i = 0; y < h; y++) {
        const yBase = y * maxCosY;
        for (let x = 0; x < w; x++, i += channels) {
            const xBase = x * maxCosX;
            let l = l_dc;
            let p = p_dc;
            let q = q_dc;
            let a = a_dc;

            for (let cy = 0, j = 0; cy < ly; cy++) {
                const fy2 = cosY[yBase + cy];
                for (let cx = cy ? 0 : 1; cx * ly < lx * (ly - cy); cx++, j++) {
                    l += l_ac[j] * cosX[xBase + cx] * fy2;
                }
            }
            for (let cy = 0, j = 0; cy < 3; cy++) {
                const fy2 = cosY[yBase + cy];
                for (let cx = cy ? 0 : 1; cx < 3 - cy; cx++, j++) {
                    const f = cosX[xBase + cx] * fy2;
                    p += p_ac[j] * f;
                    q += q_ac[j] * f;
                }
            }
            if (a_ac) {
                for (let cy = 0, j = 0; cy < 5; cy++) {
                    const fy2 = cosY[yBase + cy];
                    for (let cx = cy ? 0 : 1; cx < 5 - cy; cx++, j++) {
                        a += a_ac[j] * cosX[xBase + cx] * fy2;
                    }
                }
            }

            const b = l - (2 / 3) * p;
            const r = (3 * l - b + q) / 2;
            const g = r - q;
            pixels[i] = max(0, min(255, r * 255 + 0.5));
            pixels[i + 1] = max(0, min(255, g * 255 + 0.5));
            pixels[i + 2] = max(0, min(255, b * 255 + 0.5));
            if (hasAlpha) pixels[i + 3] = max(0, min(255, a * 255 + 0.5));
        }
    }

    return pixelsToPngDataUri(w, h, pixels, !!hasAlpha);
}
