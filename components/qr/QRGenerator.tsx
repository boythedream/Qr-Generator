"use client";

import { useEffect, useRef, useState } from "react";
import QRCodeStyling, {
    DotType,
    CornerDotType,
    CornerSquareType,
} from "qr-code-styling";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { qrSchema, type QRFormValues } from "@/lib/validators";

export default function QRGenerator() {
    const qrRef = useRef<HTMLDivElement>(null);
    const qrCode = useRef<QRCodeStyling | null>(null);

    const [loading, setLoading] = useState(false);

    const [size, setSize] = useState(300);
    const [foreground, setForeground] = useState("#4F46E5");
    const [background, setBackground] = useState("#FFFFFF");
    const [history, setHistory] = useState<string[]>([]);
    const [downloadFormat, setDownloadFormat] = useState<
        "png" | "svg" | "jpeg"
    >("png");

    const {
        register,
        handleSubmit,
        reset,
        watch,
        formState: { errors },
    } = useForm<QRFormValues>({
        resolver: zodResolver(qrSchema),
        defaultValues: {
            url: "",
        },
    });

    const url = watch("url");
    const hasQRCode = Boolean(url);

    useEffect(() => {
        qrCode.current = new QRCodeStyling({
            width: size,
            height: size,
            data: "",
            type: "svg",

            dotsOptions: {
                color: foreground,
                type: "rounded" as DotType,
            },

            backgroundOptions: {
                color: background,
            },

            cornersSquareOptions: {
                type: "extra-rounded" as CornerSquareType,
            },

            cornersDotOptions: {
                type: "dot" as CornerDotType,
            },
        });

        if (qrRef.current) {
            qrCode.current.append(qrRef.current);
        }
    }, []);

    useEffect(() => {
        if (!qrCode.current) return;

        qrCode.current.update({
            width: size,
            height: size,
            dotsOptions: {
                color: foreground,
                type: "rounded",
            },
            backgroundOptions: {
                color: background,
            },
        });
    }, [size, foreground, background]);


    useEffect(() => {
        const data = localStorage.getItem("qr-history");

        if (data) {
            setHistory(JSON.parse(data));
        }
    }, []);
    async function onSubmit(values: QRFormValues) {
        if (!qrCode.current) return;

        setLoading(true);

        qrCode.current.update({
            data: values.url,
        });

        setTimeout(() => {
            setLoading(false);
            toast.success("QR Code generated successfully!");
            const updated = [
                values.url,
                ...history.filter((item) => item !== values.url),
            ].slice(0, 8);

            setHistory(updated);

            localStorage.setItem(
                "qr-history",
                JSON.stringify(updated)
            );
        }, 500);
    }

    function handleClear() {
        reset();

        qrCode.current?.update({
            data: "",
        });

        toast.success("Form cleared");
    }
    async function downloadQR() {
        if (!qrCode.current) return;

        await qrCode.current.download({
            name: "qr-code",
            extension: downloadFormat,
        });

        toast.success(`${downloadFormat.toUpperCase()} downloaded!`);
    }
    async function copyURL() {
        if (!url) {
            toast.error("Generate a QR code first.");
            return;
        }

        await navigator.clipboard.writeText(url);

        toast.success("URL copied!");
    }
    function openURL() {
        if (!url) {
            toast.error("Generate a QR code first.");
            return;
        }

        window.open(url, "_blank");
    }

    async function shareQR() {
        if (!url) return;

        if (!navigator.share) {
            toast.error("Sharing isn't supported in this browser.");
            return;
        }

        try {
            await navigator.share({
                title: "QR Code",
                text: url,
                url,
            });
        } catch { }
    }
    return (
        <div className="grid gap-8 lg:grid-cols-2">
            {/* LEFT */}

            <div className="rounded-3xl border bg-white p-8 shadow-xl dark:bg-zinc-900">
                <div className="mb-8 flex items-center gap-3">
                    <Sparkles className="text-indigo-600" />

                    <h2 className="text-2xl font-bold">
                        Generate QR Code
                    </h2>
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-6"
                >
                    {/* URL */}

                    <div>
                        <label className="mb-2 block font-medium">
                            Website URL
                        </label>

                        <input
                            {...register("url")}
                            placeholder="https://example.com"
                            className="w-full rounded-xl border p-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500"
                        />

                        {errors.url && (
                            <p className="mt-2 text-sm text-red-500">
                                {errors.url.message}
                            </p>
                        )}
                    </div>

                    {/* BUTTONS */}

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center">
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Generating...
                                </span>
                            ) : (
                                "Generate"
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleClear}
                            className="rounded-xl border px-6 transition hover:bg-gray-100 dark:hover:bg-zinc-800"
                        >
                            Clear
                        </button>
                    </div>

                    {/* CUSTOMIZATION */}

                    <div className="space-y-5 border-t pt-6">
                        <h3 className="text-lg font-semibold">
                            Customize
                        </h3>

                        {/* SIZE */}

                        <div>
                            <label className="mb-2 block font-medium">
                                QR Size ({size}px)
                            </label>

                            <input
                                type="range"
                                min={200}
                                max={500}
                                step={50}
                                value={size}
                                onChange={(e) => setSize(Number(e.target.value))}
                                className="w-full"
                            />
                        </div>

                        {/* FOREGROUND */}

                        <div>
                            <label className="mb-2 block font-medium">
                                QR Color
                            </label>

                            <input
                                type="color"
                                value={foreground}
                                onChange={(e) => setForeground(e.target.value)}
                                className="h-12 w-full cursor-pointer rounded-lg"
                            />
                        </div>

                        {/* BACKGROUND */}

                        <div>
                            <label className="mb-2 block font-medium">
                                Background Color
                            </label>

                            <input
                                type="color"
                                value={background}
                                onChange={(e) => setBackground(e.target.value)}
                                className="h-12 w-full cursor-pointer rounded-lg"
                            />
                        </div>
                    </div>
                </form>
            </div>

            {/* RIGHT */}

            <div className="rounded-3xl border bg-white p-8 shadow-xl dark:bg-zinc-900">
                <h3 className="mb-6 text-xl font-bold">
                    QR Preview
                </h3>

                <div className="flex min-h-[420px] items-center justify-center rounded-2xl border bg-gray-50 dark:bg-zinc-800">
                    <div
                        ref={qrRef}
                        className={url ? "block" : "hidden"}
                    />

                    {!url && (
                        <p className="absolute text-center text-sm text-gray-500">
                            Enter a URL and click Generate
                        </p>
                    )}
                </div>
            </div>
            <div className="mt-6 space-y-6 border-t pt-6">
                <h3 className="text-lg font-semibold">
                    Download & Actions
                </h3>

                {/* Download Buttons */}

                <div className="space-y-4">

                    <select
                        value={downloadFormat}
                        onChange={(e) =>
                            setDownloadFormat(
                                e.target.value as "png" | "svg" | "jpeg"
                            )
                        }
                        className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
                    >
                        <option value="png" className="bg-white text-black dark:bg-zinc-900 dark:text-white">
                            PNG Image
                        </option>

                        <option value="svg" className="bg-white text-black dark:bg-zinc-900 dark:text-white">
                            SVG Vector
                        </option>

                        <option value="jpeg" className="bg-white text-black dark:bg-zinc-900 dark:text-white">
                            JPEG Image
                        </option>
                    </select>

                    <button
                        type="button"
                        disabled={!hasQRCode}
                        onClick={downloadQR}
                        className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                        Download QR
                    </button>

                </div>

                {/* Actions */}

                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        disabled={!hasQRCode}
                        onClick={copyURL}
                        className="rounded-xl border p-3 transition hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-zinc-800"
                    >
                        📋 Copy URL
                    </button>

                    <button
                        type="button"
                        disabled={!hasQRCode}
                        onClick={openURL}
                        className="rounded-xl border p-3 transition hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-zinc-800"
                    >
                        🌍 Open URL
                    </button>

                    <button
                        type="button"
                        disabled={!hasQRCode}
                        onClick={shareQR}
                        className="rounded-xl border p-3 transition hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-zinc-800"
                    >
                        📤 Share
                    </button>

                    <button
                        type="button"
                        disabled
                        className="rounded-xl border p-3 opacity-50"
                    >
                        📷 Copy QR
                    </button>
                </div>
            </div>
        </div>
    );
}