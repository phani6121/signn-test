import { config } from 'dotenv';
config();

import '@/ai/flows/create-dynamic-mock-interview-session.ts';
import '@/ai/flows/calculate-readiness-score.ts';
import '@/ai/flows/parse-resume-and-extract-skills.ts';
import '@/ai/flows/identify-skill-gaps-and-suggest-actions.ts';
import '@/ai/flows/generate-company-secrets.ts';
import '@/ai/flows/generate-probable-jd.ts';
import '@/ai/flows/test-flow.ts';
