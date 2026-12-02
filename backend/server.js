const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());


// ==========================================
// PDF UPLOAD
// ==========================================

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024
    }
});


// ==========================================
// HUGGING FACE SUMMARIZATION
// ==========================================

async function summarizeWithHuggingFace(text, length) {
    if (!process.env.HF_TOKEN) {
        throw new Error(
            "HF_TOKEN is missing. Add it to backend/.env and restart the server."
        );
    }

    let maxLength;
    let minLength;

    if (length === "short") {
        maxLength = 80;
        minLength = 30;
    }

    else if (length === "detailed") {
        maxLength = 180;
        minLength = 70;
    }

    else {
        maxLength = 120;
        minLength = 50;
    }


    const response = await fetch(
        "https://router.huggingface.co/hf-inference/models/facebook/bart-large-cnn",
        {
            method: "POST",

            headers: {
                "Authorization": `Bearer ${process.env.HF_TOKEN}`,
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                inputs: text,

                parameters: {
                    max_length: maxLength,
                    min_length: minLength,
                    do_sample: false
                }
            })
        }
    );


    const data = await response.json();


    if (!response.ok) {

        console.error("Hugging Face error:", data);

        throw new Error(
            data?.error || "Hugging Face API request failed"
        );
    }


    if (
        Array.isArray(data) &&
        data[0] &&
        data[0].summary_text
    ) {
        return data[0].summary_text;
    }


    throw new Error(
        "Hugging Face did not return a summary."
    );
}


// ==========================================
// SPLIT TEXT INTO CHUNKS
// ==========================================

function splitTextIntoChunks(text, maxCharacters = 3000) {

    const words = text.split(/\s+/);

    const chunks = [];

    let currentChunk = "";


    for (const word of words) {

        if (
            currentChunk.length + word.length + 1
            > maxCharacters
        ) {

            if (currentChunk.trim()) {
                chunks.push(currentChunk.trim());
            }

            currentChunk = word;

        }

        else {

            currentChunk += " " + word;

        }
    }


    if (currentChunk.trim()) {
        chunks.push(currentChunk.trim());
    }


    return chunks;
}


// ==========================================
// SUMMARIZE LARGE TEXT
// ==========================================

async function summarizeLargeText(text, length) {

    const chunks = splitTextIntoChunks(text);

    console.log("Number of chunks:", chunks.length);


    const summaries = [];


    for (let i = 0; i < chunks.length; i++) {

        console.log(
            `Summarizing chunk ${i + 1} of ${chunks.length}...`
        );


        const summary = await summarizeWithHuggingFace(
            chunks[i],
            length
        );


        summaries.push(summary);
    }


    // Only one chunk
    if (summaries.length === 1) {
        return summaries[0];
    }


    // Combine intermediate summaries
    const combinedSummary = summaries.join("\n\n");


    console.log("Combining chunk summaries...");


    // If still too large, summarize again
    if (combinedSummary.length > 3000) {

        return await summarizeLargeText(
            combinedSummary,
            length
        );
    }


    return await summarizeWithHuggingFace(
        combinedSummary,
        length
    );
}


// ==========================================
// SUMMARIZE TEXT OR PDF
// ==========================================

app.post(
    "/summarize",
    upload.single("pdf"),
    async (req, res) => {

        try {

            let text = req.body.text || "";

            const length = req.body.length || "medium";


            console.log(
                "Summary length:",
                length
            );


            // ==========================================
            // PDF EXTRACTION
            // ==========================================

            if (req.file) {

                console.log(
                    "PDF received:",
                    req.file.originalname
                );


                const parser = new PDFParse({
                    data: req.file.buffer
                });


                const pdfData = await parser.getText();


                text = pdfData.text;


                await parser.destroy();


                console.log(
                    "PDF text extracted successfully"
                );


                console.log(
                    "Extracted text length:",
                    text.length
                );
            }


            // ==========================================
            // CHECK INPUT
            // ==========================================

            if (!text.trim()) {

                return res.status(400).json({
                    error:
                        "Please enter text or upload a PDF."
                });
            }


            console.log(
                "Starting summarization..."
            );


            // ==========================================
            // GENERATE SUMMARY
            // ==========================================

            const summary =
                await summarizeLargeText(
                    text,
                    length
                );


            // ==========================================
            // SEND RESULT
            // ==========================================

            res.json({
                summary: summary
            });

        }


        catch (error) {

            console.error(
                "Server error:",
                error
            );


            res.status(500).json({
                error:
                    error.message ||
                    "Error summarizing the content."
            });
        }
    }
);


// ==========================================
// START SERVER
// ==========================================

app.listen(5000, () => {

    console.log(
        "Server running on port 5000"
    );

});