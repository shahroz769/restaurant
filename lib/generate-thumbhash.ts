import { rgbaToThumbHash } from 'thumbhash';
import sharp from 'sharp';

export async function generateThumbHash(input: Buffer) {
    const { data, info } = await sharp(input, { limitInputPixels: 40_000_000 })
        .autoOrient()
        .resize(100, 100, { fit: 'inside' })
        .toColourspace('srgb')
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
    return Buffer.from(rgbaToThumbHash(info.width, info.height, data)).toString('base64');
}
