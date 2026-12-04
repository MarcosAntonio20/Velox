const productImages = import.meta.glob<{ default: string }>(
  '../../assets/images/produtos/*.{png,jpg,jpeg,webp}',
  { eager: true }
);

export function getProductImage(fileName: string): string {
  const path = `../../assets/images/produtos/${fileName}`;
  return productImages[path]?.default ?? '';
}