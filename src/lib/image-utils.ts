/**
 * @fileOverview أدوات معالجة الصور وضغطها لضمان كفاءة التخزين في Firestore
 */

export async function compressImage(file: File, maxWidth = 1024, quality = 0.6): Promise<string> {
  return new Promise((resolve, reject) => {
    // التحقق مما إذا كان الملف صورة فعلاً
    if (!file.type.startsWith('image/')) {
      // إذا لم يكن صورة (مثلاً PDF)، نقوم بتحويله إلى Base64 عادي بدون ضغط
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // حساب الأبعاد الجديدة مع الحفاظ على النسبة
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxWidth) {
            width = Math.round((width * maxWidth) / height);
            height = maxWidth;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // تحويل الصورة إلى JPEG مع تحديد الجودة لتقليل الحجم بشكل كبير
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}
