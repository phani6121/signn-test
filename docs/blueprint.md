# **App Name**: InterviewDelta AI

## Core Features:

- Resume Ingestion & Parsing: Cloud Storage trigger to detect new PDF resumes, parse PDF text, and convert it into structured JSON using Gemini 1.5 Flash.
- Semantic Skill Clustering & Vector DB: Integrate Firestore Vector Search, define a schema for a skills collection, and store each skill as a vector using text-embedding-004. Implement hybrid search logic.
- Readiness Scoring Engine: Firebase Function that calculates a multi-dimensional readiness index (Core Tech, Ecosystem/Tool, Seniority/Domain Match).
- Semantic Delta Identification: A Genkit tool identifies skill gaps (Semantic Delta) if similarity score < 0.85, generating 'Bridge Action' suggestions.
- Dynamic Mock Interview Flow: Create a stateful Firestore-backed Chat session with a system prompt that injects identified skill gaps into the AI interviewer.
- User Interface for Results Display: Display readiness score and identified skill gaps in a clean user interface, providing suggestions and bridge actions.
- PDF Resume Upload: Implement UI component to allow users to upload their resume in PDF format to Cloud Storage, triggering the resume parsing flow.

## Style Guidelines:

- Primary color: Dark slate blue (#4A69BD), conveying trust and intelligence.
- Background color: Very light gray (#F0F4F8), providing a clean and professional backdrop.
- Accent color: Vivid cyan (#4CC9F0), used for interactive elements and highlights.
- Body font: 'Inter', a sans-serif font that offers a modern, clean, and neutral aesthetic for the main text content.
- Headline font: 'Space Grotesk', a sans-serif font choice that brings a futuristic, technical, scientific edge to titles, matching a cutting edge design language. If longer text is anticipated, use 'Inter' for body
- Use professional and clear icons to represent skill categories, readiness scores, and suggested actions.
- Clean and structured layout with clear sections for resume upload, readiness results, and gap analysis.
- Subtle transitions and animations to provide feedback on actions and guide users through the process.