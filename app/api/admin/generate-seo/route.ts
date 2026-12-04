import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-utils";

export async function POST(request: Request) {
    try {
        // A01: Solo admins pueden usar la API de Gemini
        const supabase = await createClient();
        const { error: authError } = await requireAdmin(supabase, "products");
        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: authError.status });
        }

        const { name, description, category } = await request.json();

        if (!name || !description) {
            return NextResponse.json(
                { error: "Falta el nombre y la descripción del producto." },
                { status: 400 }
            );
        }

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === "tu_api_key_aqui") {
            return NextResponse.json(
                { error: "La API Key de Gemini no está configurada." },
                { status: 500 }
            );
        }

        const prompt = `Eres un experto en SEO y copywriter comercial para una tienda de joyería y bisutería de lujo llamada 'Nezus'. 
Genera un Meta Título atractivo y una Meta Descripción magnética para el siguiente producto:

- Nombre: ${name}
- Descripción: ${description}
- Categoría: ${category || "Bisutería"}

Reglas:
1. El Meta Título no debe superar los 60 caracteres.
2. La Meta Descripción no debe superar los 160 caracteres.
3. Responde ESTRICTAMENTE con un objeto JSON válido, sin usar bloques de código de markdown.
Ejemplo de salida esperada:
{
  "meta_title": "Collar de Perlas Elegante | Nezus",
  "meta_description": "Descubre nuestro collar de perlas exclusivo. Diseño único para lucir sofisticada. Compra online en Nezus con envío gratis."
}`;

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.7,
                    responseMimeType: "application/json",
                }
            }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error("Gemini API error:", errorData);
            return NextResponse.json(
                { error: "Error de comunicación con la IA." },
                { status: 500 }
            );
        }

        const data = await response.json();
        const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!textResponse) {
             return NextResponse.json(
                { error: "Respuesta vacía de la IA." },
                { status: 500 }
            );
        }

        const parsed = JSON.parse(textResponse);

        return NextResponse.json({
            meta_title: parsed.meta_title,
            meta_description: parsed.meta_description,
        });

    } catch (error: any) {
        console.error("Error generating SEO:", error);
        return NextResponse.json(
            { error: "Error interno al generar el SEO." },
            { status: 500 }
        );
    }
}
