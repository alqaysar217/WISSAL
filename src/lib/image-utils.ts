
/**
 * @fileOverview أدوات معالجة الصور والمرفقات المصرفية المتقدمة
 */

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

/**
 * فحص ومعالجة الملفات لضمان النزاهة الرقمية
 */
export async function validateAndProcessFile(file: File): Promise<{ success: boolean; error?: string; base64?: string }> {
  // 1. التحقق من الحجم
  if (file.size > MAX_FILE_SIZE) {
    return { 
      success: false, 
      error: 'FILE_TOO_LARGE' 
    };
  }

  // 2. التحقق من النوع
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { 
      success: false, 
      error: 'INVALID_TYPE' 
    };
  }

  try {
    // 3. المعالجة بناءً على النوع
    if (file.type.startsWith('image/')) {
      const compressed = await compressImage(file);
      return { success: true, base64: compressed };
    } else {
      // ملفات PDF والأنواع الأخرى المسموحة تُحول لـ Base64 عادي
      const base64 = await fileToBase64(file);
      // فحص الحجم بعد التحويل لـ Base64 (لأن Firestore لديه حد 1MB للوثيقة الواحدة)
      if (base64.length > 800000) { 
        return { success: false, error: 'BASE64_TOO_LARGE' };
      }
      return { success: true, base64 };
    }
  } catch (err) {
    return { success: false, error: 'PROCESSING_ERROR' };
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}

export async function compressImage(file: File, maxWidth = 1000, quality = 0.6): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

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
        // استخدام JPEG للضغط المثالي لتقليل حجم الوثيقة في Firestore
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}
