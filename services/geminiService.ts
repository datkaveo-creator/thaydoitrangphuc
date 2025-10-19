import { GoogleGenAI, Modality } from "@google/genai";
import type { CustomizationState } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (base64Data: string) => {
    // extract mime type and pure base64 data
    const match = base64Data.match(/^data:(image\/\w+);base64,(.*)$/);
    if (!match) {
        throw new Error("Invalid base64 image data");
    }
    const mimeType = match[1];
    const data = match[2];

    return {
        inlineData: {
            data,
            mimeType,
        },
    };
};

export const separateOutfit = async (imageBase64: string): Promise<string> => {
    const imagePart = fileToGenerativePart(imageBase64);
    const prompt = "Critically analyze the provided image to identify only the clothing items worn by the person. Your task is to generate a new image that contains ONLY these clothing items, completely isolated. The person wearing the clothes, any body parts (like hands, head, legs), and the original background must be entirely removed. The final output must be just the outfit, presented on a fully transparent background. Ensure the shape, color, and texture of the clothing are preserved with high fidelity.";

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                imagePart,
                { text: prompt },
            ],
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });
    
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            return `data:${mimeType};base64,${base64ImageBytes}`;
        }
    }
    
    throw new Error("AI did not return an image of the separated outfit.");
};

export const generateTryOnImage = async (
    modelImageBase64: string, 
    outfitImageBase64: string, 
    customizations: CustomizationState,
    backgroundImageBase64?: string | null
): Promise<string> => {
    const modelImagePart = fileToGenerativePart(modelImageBase64);
    const outfitImagePart = fileToGenerativePart(outfitImageBase64);

    const imageParts = [modelImagePart, outfitImagePart];
    let backgroundInstruction = `Background: ${customizations['Bối cảnh']}`;

    if (backgroundImageBase64) {
        const backgroundImagePart = fileToGenerativePart(backgroundImageBase64);
        imageParts.push(backgroundImagePart);
        backgroundInstruction = "Use the provided background image as the background for the scene. Do not change it.";
    }


    const prompt = `
      You are an expert fashion photography AI.
      Your task is to generate a photorealistic image based on the following inputs and instructions.
      
      INPUTS:
      1. A model image.
      2. An image of an outfit.
      3. (Optional) A background image.
      
      INSTRUCTIONS:
      - Create a new image featuring the person from the model image.
      - **CRITICAL: You MUST preserve the exact facial features, identity, and likeness of the person from the model image. Do not alter their face in any way. The final image's face must be identical to the model image's face.**
      - Dress the person in the provided outfit. The outfit should fit naturally and realistically.
      - Apply the following stylistic elements:
        - Gender: ${customizations['Giới tính']}
        - Expression: ${customizations['Biểu cảm']}
        - Image Type: ${customizations['Loại ảnh']}
        - Aspect Ratio: ${customizations['Tỷ lệ khung hình']}
        - Pose: ${customizations['Tư thế']}
        - ${backgroundInstruction}
        - Weather: ${customizations['Thời tiết']}
        - Lighting: ${customizations['Ánh sáng']}
        - Props: ${customizations['Đạo cụ']}
        - Camera Angle: ${customizations['Góc máy']}
        - Image Effect: ${customizations['Hiệu ứng ảnh']}
      - Additional custom instructions: "${customizations['Lời nhắc tùy chỉnh'] || 'None'}"
      
      The final image must be highly realistic, high-quality, and seamlessly blend the model, outfit, and environment, while strictly maintaining the model's original facial identity.
    `;
    
    // FIX: Refactored to construct the `parts` array with both image and text content
    // at once. This allows TypeScript to correctly infer the union type for the array,
    // resolving an error where a text part couldn't be pushed to an array of image parts.
    const parts = [...imageParts, { text: prompt }];

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: parts,
        },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            const base64ImageBytes = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            return `data:${mimeType};base64,${base64ImageBytes}`;
        }
    }

    throw new Error("AI did not return a final generated image.");
};