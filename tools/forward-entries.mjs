// Keep the historical source entries for reverse lookup. They must not be
// offered as general replacements for the constituents of these whole words.
export function forwardEntries(items) {
  const retired = new Map();
  for (const [root, display, part, oldDisplay] of [
    ['hermafrodit', '两性', 'afrodit', '性ᴬᶠ'],
    ['hermafrodit', '两性', 'herm', '两ᴴ'],
    ['vulkaniz', '硫化', 'vulkan', '硫ⱽ'],
  ]) {
    if (items.some(entry => entry.sourceRoot === root && entry.body === display)) {
      retired.set(part, oldDisplay);
    }
  }
  return items.filter(entry => entry.type !== 'sep' || retired.get(entry.sourceRoot) !== entry.body);
}
