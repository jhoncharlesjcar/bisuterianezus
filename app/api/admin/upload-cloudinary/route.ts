import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-utils";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
    try {
        // A01: Solo admins pueden subir imágenes a Cloudinary
        const supabase = await createClient();
        const { error: authError } = await requireAdmin(supabase);
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status });
        }

        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json(
                { error: "No se proporcionó un archivo." },
                { status: 400 }
            );
        }

        const MAX_SIZE = 10 * 1024 * 1024; // 10MB
        if (file.size > MAX_SIZE) {
            return NextResponse.json(
                { error: "El archivo excede el tamaño máximo de 10MB." },
                { status: 400 }
            );
        }

        const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
        if (!ALLOWED_TYPES.includes(file.type)) {
            return NextResponse.json(
                { error: "Tipo de archivo no permitido. Solo JPG, PNG, WEBP, AVIF." },
                { status: 400 }
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        const base64Data = buffer.toString("base64");
        const fileUri = `data:${file.type};base64,${base64Data}`;

        const result = await new Promise((resolve, reject) => {
            cloudinary.uploader.upload(
                fileUri,
                {
                    folder: "nezus/products",
                    gravity: "auto",
                    crop: "fill",
                    aspect_ratio: "2:3",
                    quality: "auto",
                    fetch_format: "auto",
                },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
        });

        return NextResponse.json({
            url: (result as any).secure_url,
        });
    } catch (error: any) {
        console.error("Error uploading to Cloudinary:", error);
        return NextResponse.json(
            { error: "Error interno al subir la imagen" },
            { status: 500 }
        );
    }
}
