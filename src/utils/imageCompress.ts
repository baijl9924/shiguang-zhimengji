export async function compressLocalImages(
  files: FileList | File[],
  maxCount = 4,
  maxDim = 720,
  quality = 0.78
): Promise<string[]> {
  const list = Array.from(files).slice(0, maxCount);
  const results: string[] = [];

  for (const file of list) {
    if (!file.type.startsWith('image/')) continue;
    try {
      const dataUrl = await compressSingleImage(file, maxDim, quality);
      if (dataUrl) results.push(dataUrl);
    } catch {
      // Skip unreadable images gracefully
    }
  }

  return results;
}

function compressSingleImage(
  file: File,
  maxDim: number,
  quality: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('File read failed'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      if (!src) {
        reject(new Error('Empty image data'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Image decode failed'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.fillStyle = '#FFFDF9';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
