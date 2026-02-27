import { createPresignedPost } from "@aws-sdk/s3-presigned-post";
import { s3Client } from "@/lib/s3";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
    try {
        const { filename, contentType } = await req.json();

        const fileKey = `${uuidv4()}-${filename}`;

        const { url, fields } = await createPresignedPost(s3Client, {
            Bucket: process.env.AWS_BUCKET_NAME!,
            Key: fileKey,
            Conditions: [
                ["content-length-range", 0, 26214400], // up to 25 MB
                ["starts-with", "$Content-Type", contentType],
            ],
            Fields: {
                "Content-Type": contentType,
            },
            Expires: 600, // Seconds before the presigned post expires. 3600 by default.
        });

        return Response.json({ url, fields, fileKey });
    } catch (error) {
        console.error(error);
        return Response.json({ error: "Error creating presigned URL" }, { status: 500 });
    }
}
