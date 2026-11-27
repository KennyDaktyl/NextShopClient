"use client";

import React, { useEffect, useRef } from "react";
import { ImageUp, Trash2 } from "lucide-react";
import { useForm, SubmitHandler, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { handleContactFormWithAttachment } from "@/app/(static-pages)/kontakt/actions";
import { z } from "zod";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { shrinkImage } from "./shrinkImage";

const MAX_PHOTO_SIZE = 10 * 1024 * 1024; // 10 MB – ten sam limit co w backendzie

const contactFormSchema = z.object({
	title: z.string().min(1, "Tytuł jest wymagany"),
	email: z.string().email("Podaj poprawny adres email"),
	message: z.string().min(1, "Wiadomość jest wymagana"),
});

type ContactFormData = z.infer<typeof contactFormSchema> & {
	gRecaptchaToken: string;
};

export const ContactForm: React.FC = () => {
	const { executeRecaptcha } = useGoogleReCaptcha();
	const methods = useForm<ContactFormData>({
		resolver: zodResolver(contactFormSchema),
		defaultValues: {
			title: "",
			email: "",
			message: "",
		},
	});

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = methods;

	const [loading, setLoading] = React.useState(false);
	const [submitStatus, setSubmitStatus] = React.useState<string>("");
	const [isRecaptchaReady, setIsRecaptchaReady] = React.useState(false);
	const [photoFile, setPhotoFile] = React.useState<File | null>(null);
	const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
	const [photoError, setPhotoError] = React.useState("");
	const fileInputRef = useRef<HTMLInputElement>(null);

	const clearPhoto = () => {
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		setPhotoFile(null);
		setPreviewUrl(null);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	const onPhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setPhotoError("");
		const file = event.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			setPhotoError("Dozwolone są tylko pliki graficzne (JPG, PNG, WEBP).");
			event.target.value = "";
			return;
		}
		if (file.size > MAX_PHOTO_SIZE) {
			setPhotoError("Zdjęcie jest za duże (limit 10 MB).");
			event.target.value = "";
			return;
		}
		if (previewUrl) URL.revokeObjectURL(previewUrl);
		setPhotoFile(file);
		setPreviewUrl(URL.createObjectURL(file));
	};

	useEffect(() => {
		if (executeRecaptcha) {
			setIsRecaptchaReady(true);
		}
	}, [executeRecaptcha]);

	const onSubmit: SubmitHandler<ContactFormData> = async (data) => {
		setSubmitStatus("");
		setLoading(true);

		if (!isRecaptchaReady) {
			toast.error("ReCAPTCHA not available. Please try again later.");
			setLoading(false);
			return;
		}

		try {
			const gRecaptchaToken = await executeRecaptcha!("contactSubmit");

			const formData = new FormData();
			formData.append("title", data.title);
			formData.append("email", data.email);
			formData.append("message", data.message);
			formData.append("gRecaptchaToken", gRecaptchaToken);
			if (photoFile) {
				formData.append("attachment", await shrinkImage(photoFile));
			}

			const result = await handleContactFormWithAttachment(formData);

			if (result.success) {
				toast.success("Wiadomość została wysłana.");
				methods.reset();
				clearPhoto();
			} else {
				setSubmitStatus(result.message || "Nie udało się wysłać wiadomości. Spróbuj ponownie.");
				toast.error("Nie udało się wysłać wiadomości. Spróbuj ponownie.", {
					position: "top-right",
					autoClose: 1500,
					hideProgressBar: false,
					closeOnClick: true,
					pauseOnHover: true,
					draggable: true,
					progress: undefined,
				});
			}
		} catch (error) {
			console.error("Error submitting form:", error);
			setSubmitStatus("Wystąpił błąd. Spróbuj ponownie.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<FormProvider {...methods}>
			<form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-1">
				<div>
					<Label htmlFor="title" className="mb-1 text-sm font-semibold">
						Tytuł <span className="text-red-500">*</span>
					</Label>
					<Input
						type="text"
						id="title"
						{...register("title")}
						className="mt-1 block w-full rounded-md border p-2"
					/>
					{errors.title && <p className="text-sm text-red-500">{errors.title.message}</p>}
				</div>

				<div>
					<Label htmlFor="email" className="mb-1 text-sm font-semibold">
						Adres e-mail <span className="text-red-500">*</span>
					</Label>
					<Input
						type="email"
						id="email"
						{...register("email")}
						className="mt-1 block w-full rounded-md border p-2"
					/>
					{errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
				</div>

				<div>
					<Label htmlFor="message" className="mb-1 text-sm font-semibold">
						Wiadomość <span className="text-red-500">*</span>
					</Label>
					<textarea
						id="message"
						{...register("message")}
						className="mt-1 block w-full rounded-md border p-2"
						rows={5}
					/>
					{errors.message && <p className="text-sm text-red-500">{errors.message.message}</p>}
				</div>

				<div>
					<Label htmlFor="attachment" className="mb-1 text-sm font-semibold">
						Zdjęcie (opcjonalnie)
					</Label>
					<p className="mb-2 text-xs text-gray-500">
						Np. zdjęcie klucza: grot i główka kluczyka. JPG, PNG lub WEBP, do 10 MB.
					</p>
					<input
						ref={fileInputRef}
						type="file"
						id="attachment"
						accept="image/*"
						onChange={onPhotoChange}
						className="sr-only"
					/>
					{previewUrl && photoFile ? (
						<div className="flex items-center gap-3 rounded-md border p-2">
							{/* eslint-disable-next-line @next/next/no-img-element */}
							<img
								src={previewUrl}
								alt="Podgląd załączonego zdjęcia"
								className="h-16 w-16 rounded object-cover"
							/>
							<span className="min-w-0 flex-1 truncate text-sm text-gray-700">
								{photoFile.name}
							</span>
							<button
								type="button"
								onClick={clearPhoto}
								className="flex items-center gap-1 rounded-md px-2 py-1 text-sm text-red-600 hover:bg-red-50"
							>
								<Trash2 className="h-4 w-4" aria-hidden="true" />
								Usuń
							</button>
						</div>
					) : (
						<label
							htmlFor="attachment"
							className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 px-4 py-4 text-sm font-medium text-gray-700 transition hover:border-gray-400 hover:bg-gray-50"
						>
							<ImageUp className="h-5 w-5" aria-hidden="true" />
							Dodaj zdjęcie
						</label>
					)}
					{photoError && <p className="mt-1 text-sm text-red-500">{photoError}</p>}
				</div>

				<Button
					type="submit"
					className="w-full rounded-md px-4 py-2 text-white transition"
					disabled={loading || !isRecaptchaReady}
				>
					{loading ? "Wysyłanie..." : "Wyślij"}
				</Button>

				{submitStatus && <p className="mt-4 text-center text-sm text-red-600">{submitStatus}</p>}
			</form>
		</FormProvider>
	);
};

export default ContactForm;
