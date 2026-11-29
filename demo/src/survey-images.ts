// Browsers often omit the MIME type for professional image formats.
const extensions = 'jpg jpeg png gif webp avif bmp svg heic heif tif tiff psd psb ai eps raw dng cr2 cr3 nef arw orf rw2 raf exr hdr jxl ico'.split(' ')
export const imageAccept = ['image/*', ...extensions.map(ext => '.' + ext)].join(',')
export const megabyte = 1024 * 1024

export function isSurveyImage(name: string, type: string) {
  return type.startsWith('image/') || extensions.includes(name.split('.').pop()?.toLowerCase() ?? '')
}
