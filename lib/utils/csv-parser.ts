import { v4 as uuidv4 } from "uuid";
import {
    ParsedQuestion,
    CSVRowError,
    CSVParseResult,
    REQUIRED_HEADERS,
    questionSchema
} from "@/lib/schemas/question";

export function parseCSV(csvContent: string): CSVParseResult {
    const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
    const headers = lines[0].split(",").map(h => h.trim());

    const validQuestions: ParsedQuestion[] = [];
    const errors: CSVRowError[] = [];

    // Validate headers
    const missingHeaders = REQUIRED_HEADERS.filter(h => !headers.includes(h));
    if (missingHeaders.length > 0) {
        return {
            validQuestions: [],
            errors: [{
                row: 0,
                errors: [`Missing headers: ${missingHeaders.join(", ")}`],
                rawData: {},
            }],
            totalRows: 0
        };
    }

    // Parse rows
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map(v => v.trim());
        const rowData: Record<string, string> = {};

        headers.forEach((header, index) => {
            rowData[header] = values[index] || "";
        });

        try {
            // Validate against schema
            const validated = questionSchema.parse({
                question: rowData.question,
                optionA: rowData.optionA,
                optionB: rowData.optionB,
                optionC: rowData.optionC,
                optionD: rowData.optionD,
                correctAnswer: rowData.correctAnswer?.toUpperCase(),
                explanation: rowData.explanation,
                category: rowData.category,
                difficulty: rowData.difficulty as any,
            });

            validQuestions.push({
                ...validated,
                id: uuidv4(),
                uploadedAt: new Date(),
            });
        } catch (error: any) {
            errors.push({
                row: i,
                errors: error.errors ? error.errors.map((e: any) => e.message) : [error.message],
                rawData: rowData,
            });
        }
    }

    return {
        validQuestions,
        errors,
        totalRows: lines.length - 1,
    };
}
