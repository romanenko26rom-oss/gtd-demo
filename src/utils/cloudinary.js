import hostedMedia from '@assets/hosted-media.json'

function buildCloudinaryUrl(baseUrl, transformations, ext = null) {
  const marker = '/video/upload/'
  const idx = baseUrl.indexOf(marker)
  if (idx === -1) return baseUrl
  const prefix = baseUrl.slice(0, idx + marker.length)
  let rest = baseUrl.slice(idx + marker.length)
  if (ext) {
    rest = rest.replace(/\.[a-z0-9]+$/i, `.${ext}`)
  }
  return `${prefix}${transformations}/${rest}`
}

/**
 * Builds desktop (16:9 native 1280x720) and mobile portrait (9:16 g_auto subject-tracking, 404x720)
 * scroll-scrubbed renditions + exact frame-0 posters for a hosted-media.json entry.
 * - Drops audio (ac_none)
 * - Adds a keyframe every 0.2s (~5 frames, ki_0.2) while preserving all original frames
 * - Never upscales past source 720p height
 */
export function getScrubbedVideoSources(key) {
  const entry = hostedMedia[key]
  if (!entry?.video) {
    throw new Error(`Missing hosted-media.json entry for "${key}"`)
  }
  const baseUrl = entry.video
  return {
    desktopVideo: buildCloudinaryUrl(baseUrl, 'ac_none,ki_0.2,q_auto:good'),
    mobileVideo: buildCloudinaryUrl(baseUrl, 'c_fill,g_auto,ar_9:16,h_720/ac_none,ki_0.2,q_auto:good'),
    desktopPoster: buildCloudinaryUrl(baseUrl, 'so_0,f_auto,q_auto:good', 'jpg'),
    mobilePoster: buildCloudinaryUrl(baseUrl, 'c_fill,g_auto,ar_9:16,h_720/so_0,f_auto,q_auto:good', 'jpg'),
  }
}
