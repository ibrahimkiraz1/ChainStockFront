import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** API'den gelen resim URL'si gerçek dosyaya mı işaret ediyor (bozuk "file"/"files" path'leri hariç). */
export function isValidImageUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== 'string' || !url.trim()) return false
  const u = url.trim()
  return !u.endsWith('/file') && !u.endsWith('/files')
}
