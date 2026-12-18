export async function preload(images: HTMLImageElement[]) {
  // Décoder les éléments réellement affichés avant de lancer la caméra.
  return Promise.all(images.map(async image => {
    try {
      await image.decode();
      return true;
    } catch {
      return image.complete && image.naturalWidth > 0;
    }
  }));
}
