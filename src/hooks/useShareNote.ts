import { useCallback, useRef, useState } from "react";
import { File, Paths } from "expo-file-system";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Note } from "../types/note";

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const getSafeFileName = (title: string) => {
  return (
    title
      .trim()
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
      .replace(/[. ]+$/g, "")
      .slice(0, 100) || "Untitled note"
  );
};

export const useShareNote = () => {
  const [isSharing, setIsSharing] = useState(false);
  const sharingRef = useRef(false);

  const shareNote = useCallback(async (note: Note) => {
    if (sharingRef.current) return;

    sharingRef.current = true;
    setIsSharing(true);

    try {
      const available = await Sharing.isAvailableAsync();

      if (!available) {
        throw new Error("Sharing is not available on this device.");
      }

      if (!note.imageUri) {
        throw new Error("This note has no photo.");
      }

      const imageFile = new File(note.imageUri);

      if (!imageFile.exists) {
        throw new Error("The photo is not available on this device.");
      }

      const base64 = await imageFile.base64();
      const mimeType = imageFile.type || "image/jpeg";

      const title = escapeHtml(note.title || "Untitled note");

      const description = escapeHtml(note.description || "No description");

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8" />

            <style>
              @page {
                margin: 30px;
              }

              body {
                font-family: sans-serif;
                color: #171717;
              }

              h1 {
                font-size: 26px;
                margin: 0 0 16px;
                overflow-wrap: break-word;
              }

              img {
                display: block;
                width: 100%;
                height: auto;
                max-height: 380px;
                object-fit: contain;
                margin-bottom: 20px;
              }

              h2 {
                font-size: 18px;
                margin: 0 0 8px;
                break-after: avoid;
                page-break-after: avoid;
              }

              p {
                font-size: 15px;
                line-height: 1.6;
                margin: 0;
                white-space: pre-wrap;
                overflow-wrap: break-word;
                orphans: 2;
                widows: 2;
              }
            </style>
          </head>

          <body>
            <h1>${title}</h1>

            <img
              src="data:${mimeType};base64,${base64}"
            />

            <h2>Description</h2>

            <p>${description}</p>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({
        html,
      });

      const fileName = `${getSafeFileName(note.title || "")}.pdf`;

      const pdfFile = new File(Paths.cache, fileName);

      if (pdfFile.exists) {
        pdfFile.delete();
      }
      const generatedFile = new File(uri);
      generatedFile.move(pdfFile);

      await Sharing.shareAsync(pdfFile.uri, {
        mimeType: "application/pdf",
        dialogTitle: "Share note",
        UTI: "com.adobe.pdf",
      });
    } finally {
      sharingRef.current = false;
      setIsSharing(false);
    }
  }, []);

  return {
    shareNote,
    isSharing,
  };
};
