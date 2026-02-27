import {
  questionSchema,
  type ParsedQuestion,
  type CSVRowError,
  type CSVParseResult,
  REQUIRED_HEADERS,
} from "./schemas/question";

function generateId(): string {
  return `q_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"' && inQuotes && nextChar === '"') {
      current += '"';
      i++;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());

  return result;
}

export function parseCSV(csvContent: string): CSVParseResult {
  const lines = csvContent.split(/\r?\n/).filter((line) => line.trim());

  if (lines.length === 0) {
    return { validQuestions: [], errors: [], totalRows: 0 };
  }

  const headerLine = lines[0];
  const headers = parseCSVLine(headerLine).map((h) =>
    h.toLowerCase().replace(/\s+/g, "")
  );

  // Map common header variations
  const headerMap: Record<string, string> = {
    question: "question",
    optiona: "optionA",
    option_a: "optionA",
    "option a": "optionA",
    a: "optionA",
    optionb: "optionB",
    option_b: "optionB",
    "option b": "optionB",
    b: "optionB",
    optionc: "optionC",
    option_c: "optionC",
    "option c": "optionC",
    c: "optionC",
    optiond: "optionD",
    option_d: "optionD",
    "option d": "optionD",
    d: "optionD",
    correctanswer: "correctAnswer",
    correct_answer: "correctAnswer",
    correct: "correctAnswer",
    answer: "correctAnswer",
    explanation: "explanation",
    category: "category",
    difficulty: "difficulty",
  };

  const normalizedHeaders = headers.map(
    (h) => headerMap[h] || h
  );

  // Check for missing required headers
  const missingHeaders = REQUIRED_HEADERS.filter(
    (required) => !normalizedHeaders.includes(required)
  );

  if (missingHeaders.length > 0) {
    return {
      validQuestions: [],
      errors: [
        {
          row: 1,
          errors: [`Missing required headers: ${missingHeaders.join(", ")}`],
          rawData: { headers: headerLine },
        },
      ],
      totalRows: 0,
    };
  }

  const validQuestions: ParsedQuestion[] = [];
  const errors: CSVRowError[] = [];
  const uploadedAt = new Date();

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const values = parseCSVLine(line);
    const rawData: Record<string, string> = {};

    normalizedHeaders.forEach((header, index) => {
      rawData[header] = values[index] || "";
    });

    const result = questionSchema.safeParse(rawData);

    if (result.success) {
      validQuestions.push({
        ...result.data,
        id: generateId(),
        uploadedAt,
      });
    } else {
      const errorMessages = result.error.issues.map(
        (e) => `${e.path.join(".")}: ${e.message}`
      );
      errors.push({
        row: i + 1,
        errors: errorMessages,
        rawData,
      });
    }
  }

  return {
    validQuestions,
    errors,
    totalRows: lines.length - 1,
  };
}

export function generateCSVTemplate(): string {
  const headers = [
    "question",
    "optionA",
    "optionB",
    "optionC",
    "optionD",
    "correctAnswer",
    "explanation",
    "category",
    "difficulty",
  ];

  const sampleRows = [
    [
      "What is the capital of France?",
      "London",
      "Berlin",
      "Paris",
      "Madrid",
      "C",
      "Paris is the capital city of France",
      "Geography",
      "easy",
    ],
    [
      "Which planet is known as the Red Planet?",
      "Venus",
      "Mars",
      "Jupiter",
      "Saturn",
      "B",
      "Mars appears red due to iron oxide on its surface",
      "Science",
      "easy",
    ],
  ];

  return [headers.join(","), ...sampleRows.map((row) => row.join(","))].join(
    "\n"
  );
}
