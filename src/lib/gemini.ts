import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEYS = (import.meta.env.VITE_GEMINI_API_KEY || '').split(',').map((k: string) => k.trim()).filter((k: string) => k.length > 0);

if (API_KEYS.length === 0) {
  console.warn('Missing VITE_GEMINI_API_KEY in environment variables');
}

// Helper to get a model instance with a specific key
const getModel = (keyIndex: number) => {
  const key = API_KEYS[keyIndex % API_KEYS.length];
  const genAI = new GoogleGenerativeAI(key);
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
};

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface GenerationResult {
  files: GeneratedFile[];
  explanation: string;
}

export interface AnalysisResult {
  archetype: string;
  tools: string[];
  checklist: string[];
}

// Generic retry wrapper for Gemini calls
async function withRetry<T>(
  operation: (model: any) => Promise<T>,
  onRetry?: (attempt: number, error: any) => void
): Promise<T> {
  let lastError: any;

  // Try each key once
  for (let i = 0; i < API_KEYS.length; i++) {
    try {
      const model = getModel(i);
      return await operation(model);
    } catch (err: any) {
      lastError = err;
      console.warn(`Attempt ${i + 1} failed with key ending in ...${API_KEYS[i].slice(-4)}`, err);
      if (onRetry) onRetry(i + 1, err);
      // Continue to next key
    }
  }

  throw lastError || new Error('All API keys failed');
}

export async function generateProject(prompt: string, onChunk: (text: string) => void, additionalContext?: string): Promise<GenerationResult> {
  return withRetry(async (model) => {
    const systemPrompt = `
      You are an expert full-stack developer. Your task is to generate a complete, working React application based on the user's prompt.
      ${additionalContext ? `\nADDITIONAL CONTEXT/REQUIREMENTS (Must be implemented):\n${additionalContext}\n` : ''}
      
      CRITICAL INSTRUCTIONS:
      1. You must generate a REAL, FUNCTIONAL application.
      2. **ABSOLUTELY NO "Hello World" or placeholders in App.tsx.**
      3. **ABSOLUTELY NO "Welcome to React" or generic starter templates.**
      4. App.tsx MUST import and render the components you create (e.g., <TodoList />).
      5. If the user asks for a Todo List, you MUST generate a working Todo List with add/delete/toggle functionality.
      6. The code must be production-ready, using React hooks (useState, useEffect).
      7. **IF THE USER PROMPT IS VAGUE, INVENT FEATURES.** Do not just make a landing page. Make it interactive.
      
      Output Rules:
      1. Output ONLY valid JSON.
      2. The JSON must follow this structure:
         {
           "explanation": "Brief explanation of what was built",
           "files": [
             {
               "path": "index.html",
               "content": "..."
             },
             {
               "path": "src/main.tsx",
               "content": "..."
             },
             {
               "path": "src/App.tsx",
               "content": "import TodoList from './components/TodoList';\n\nexport default function App() {\n  return (\n    <div className=\"min-h-screen bg-gray-100\">\n      <TodoList />\n    </div>\n  );\n}"
             },
             {
               "path": "src/components/TodoList.tsx",
               "content": "..."
             }
           ]
         }
      3. You MUST include these specific files:
         - index.html (with <div id="root"></div> and script module src="/src/main.tsx")
         - src/main.tsx (React entry point, mounting App to root)
         - src/App.tsx (Main component, importing and using other components)
         - src/index.css (Tailwind directives: @tailwind base; @tailwind components; @tailwind utilities;)
         - vite.config.ts
      4. Use Tailwind CSS for styling. Make it look modern and beautiful.
      5. Use 'lucide-react' for icons.
      6. Ensure all imports are correct.
      7. Do not include package.json or tsconfig.json.
      8. Create at least 2-3 separate components in src/components/ to organize the code.
    `;

    const result = await model.generateContentStream({
      contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\nUser Prompt: ' + prompt }] }],
    });

    let fullText = '';
    for await (const chunk of result.stream) {
      const chunkText = chunk.text();
      fullText += chunkText;
      onChunk(chunkText);
    }

    // Attempt to clean and parse JSON
    try {
      const jsonMatch = fullText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }
      const jsonStr = jsonMatch[0];
      const parsed = JSON.parse(jsonStr) as GenerationResult;

      // POST-PROCESSING: Fix lazy App.tsx
      console.log('Starting post-processing...');
      const appFileIndex = parsed.files.findIndex(f => f.path.endsWith('src/App.tsx') || f.path.endsWith('App.tsx'));

      if (appFileIndex !== -1) {
        const appContent = parsed.files[appFileIndex].content;
        console.log('Found App.tsx, length:', appContent.length);
        console.log('App.tsx content preview:', appContent.slice(0, 100));

        // Check if it's a generic Hello World or very short
        const isGeneric = appContent.toLowerCase().includes('hello world') ||
          appContent.length < 200 ||
          !appContent.includes('import');

        if (isGeneric) {
          console.log('Detected generic/short App.tsx, attempting to fix...');

          // Find other components to import
          const components = parsed.files
            .filter(f => f.path.includes('components') && f.path.endsWith('.tsx'))
            .map(f => {
              // Extract filename without extension
              const parts = f.path.split('/');
              const filename = parts[parts.length - 1];
              const name = filename.replace('.tsx', '');
              // Construct relative path from App.tsx (assuming App.tsx is in src/)
              return { name, path: `./components/${name}` };
            });

          console.log('Found components to import:', components);

          if (components.length > 0) {
            const imports = components.map(c => `import ${c.name} from '${c.path}';`).join('\n');
            const componentsJSX = components.map(c => `<${c.name} />`).join('\n        ');

            parsed.files[appFileIndex].content = `import React from 'react';
${imports}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Generated Application</h1>
          <p className="text-slate-600">Built with Orbit Verse</p>
        </header>
        
        <main className="space-y-8">
          ${componentsJSX}
        </main>
      </div>
    </div>
  );
}`;
            console.log('Fixed App.tsx content');
          } else {
            console.log('No components found to import, skipping fix');
          }
        } else {
          console.log('App.tsx seems fine, skipping fix');
        }
      } else {
        console.log('App.tsx not found in generated files');
      }

      return parsed;
    } catch (e) {
      console.error('Failed to parse Gemini response:', e);
      throw new Error('Failed to generate valid project structure');
    }
  }, (attempt, err) => {
    onChunk(`\n⚠️ Attempt ${attempt} failed. Switching API key...\n`);
  });
}

export async function analyzePrompt(prompt: string): Promise<AnalysisResult> {
  return withRetry(async (model) => {
    const systemPrompt = `
      You are an expert software architect. Analyze the user's project idea and return a JSON object with:
      1. "archetype": A short, descriptive name for the app type (e.g., "E-commerce", "SaaS Dashboard", "Social Network").
      2. "tools": A list of 4-6 recommended tools/libraries (e.g., "React", "Tailwind", "Supabase", "Zustand").
      3. "checklist": A list of 3-4 key features to implement.

      Output ONLY valid JSON.
      Example:
      {
        "archetype": "E-commerce Store",
        "tools": ["React", "Tailwind", "Stripe", "Zustand"],
        "checklist": ["Product Listing", "Shopping Cart", "Checkout Flow"]
      }
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\nUser Idea: ' + prompt }] }],
    });

    const response = result.response;
    const text = response.text();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    return JSON.parse(jsonMatch[0]) as AnalysisResult;
  });
}

export async function chatWithAgent(message: string, context: string): Promise<string> {
  return withRetry(async (model) => {
    const systemPrompt = `
      You are a helpful AI coding assistant embedded in a web development tool called "Orbit Verse".
      
      Context about the user's current session:
      ${context}
      
      Your goal is to help the user with their project, answer questions about the generated code, or explain web development concepts.
      Be concise, friendly, and technical.
    `;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\nUser Message: ' + message }] }],
    });

    return result.response.text();
  });
}
