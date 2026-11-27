"use server";

import { sendContactEmailWithAttachment } from "@/api/sendContactEmailWithAttachment";
import { sendContactEmail } from "@/api/sendEmailByContactForm";
import { StampDesignLine } from "@/app/types";

export const handleContactFormSubmission = async ({
	title,
	email,
	message,
	phone,
	stampDesign,
	stampImage,
	stampColor,
}: {
	title: string;
	email: string;
	message: string;
	phone?: string;
	stampDesign?: StampDesignLine[];
	stampImage?: string;
	stampColor?: string;
}) => {
	try {
		const response = await sendContactEmail({
			title,
			email,
			message,
			phone,
			stampDesign,
			stampImage,
			stampColor,
		});

		if ("message" in response) {
			return { success: true, message: "Wiadomość wysłana pomyślnie!" };
		} else {
			return { success: false, message: "Coś poszło nie tak, spróbuj ponownie później." };
		}
	} catch (error) {
		return { success: false, message: "Błąd podczas wysyłania wiadomości." };
	}
};

/** Zakładka Kontakt: FormData (title, email, message, opcjonalnie attachment). */
export const handleContactFormWithAttachment = async (formData: FormData) => {
	try {
		const response = await sendContactEmailWithAttachment(formData);
		if ("message" in response) {
			return { success: true, message: "Wiadomość wysłana pomyślnie!" };
		}
		const attachmentError = response.errors?.attachment?.[0];
		return {
			success: false,
			message: attachmentError
				? `Załącznik: ${attachmentError}`
				: "Coś poszło nie tak, spróbuj ponownie później.",
		};
	} catch (error) {
		console.error("Error submitting contact form with attachment:", error);
		return { success: false, message: "Błąd podczas wysyłania wiadomości." };
	}
};
