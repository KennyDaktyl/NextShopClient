const MAX_DIMENSION = 2000;
const SKIP_BELOW_BYTES = 1.5 * 1024 * 1024;

/**
 * Zmniejsza duże zdjęcie z telefonu do max 2000 px (JPEG) – szybsza wysyłka i mniejszy mail.
 * Gdy przeglądarka nie umie odczytać formatu (np. HEIC w Chrome), zwraca oryginał.
 */
export const shrinkImage = async (file: File): Promise<File> => {
	if (file.size <= SKIP_BELOW_BYTES || typeof createImageBitmap !== "function") {
		return file;
	}
	try {
		const bitmap = await createImageBitmap(file);
		const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
		const canvas = document.createElement("canvas");
		canvas.width = Math.round(bitmap.width * scale);
		canvas.height = Math.round(bitmap.height * scale);
		canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
		bitmap.close();
		const blob = await new Promise<Blob | null>((resolve) =>
			canvas.toBlob(resolve, "image/jpeg", 0.85),
		);
		if (!blob || blob.size >= file.size) {
			return file;
		}
		const name = file.name.replace(/\.[^.]+$/, "") || "zdjecie";
		return new File([blob], `${name}.jpg`, { type: "image/jpeg" });
	} catch {
		return file;
	}
};
