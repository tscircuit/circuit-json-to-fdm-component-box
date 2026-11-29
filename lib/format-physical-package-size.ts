export function formatPhysicalPackageSize(
  pcbRecord: { width?: unknown; height?: unknown } | undefined,
): string | undefined {
  const rawWidth = pcbRecord?.width
  const rawHeight = pcbRecord?.height
  if (
    typeof rawWidth !== "number" ||
    typeof rawHeight !== "number" ||
    !Number.isFinite(rawWidth) ||
    !Number.isFinite(rawHeight) ||
    rawWidth <= 0 ||
    rawHeight <= 0
  ) {
    return undefined
  }
  const roundedWidth = Math.round(rawWidth * 10_000) / 10_000
  const roundedHeight = Math.round(rawHeight * 10_000) / 10_000
  if (roundedWidth <= 0 || roundedHeight <= 0) return undefined
  const shortSide = Math.min(roundedWidth, roundedHeight)
  const longSide = Math.max(roundedWidth, roundedHeight)
  return `${shortSide}x${longSide}`
}
