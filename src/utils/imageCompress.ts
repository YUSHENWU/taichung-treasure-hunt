/**
 * 將手機拍攝或相簿選取的照片壓縮為適合儲存於 localStorage 與 Firebase 的 JPEG DataURL
 * 最大邊長 720px，品質 0.65（約 40–80 KB）
 */
export async function compressImageFile(
  file: File,
  maxDimension = 720,
  quality = 0.65
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('無法讀取照片檔案'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('照片格式不支援'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('無法建立畫布'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
