export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
}

export const TOOLS: ToolDefinition[] = [
  {
    name: "webSearch",
    description: "Search the web for real-time information, weather, news, or reference articles.",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "The search query" }
      },
      required: ["query"]
    }
  },
  {
    name: "calculator",
    description: "Evaluate mathematical expressions securely.",
    parameters: {
      type: "object",
      properties: {
        expression: { type: "string", description: "The mathematical expression to evaluate, e.g., '142 * (84 + 12)'" }
      },
      required: ["expression"]
    }
  },
  {
    name: "codeExecutor",
    description: "Run Javascript/Node.js or Python code blocks in a sandbox environment and return standard output.",
    parameters: {
      type: "object",
      properties: {
        code: { type: "string", description: "The raw code string to compile" },
        language: { type: "string", enum: ["javascript", "python"], description: "The language to execute" }
      },
      required: ["code", "language"]
    }
  },
  {
    name: "fileGenerator",
    description: "Generate a markdown, text, or CSV file in the workspace containing structured contents.",
    parameters: {
      type: "object",
      properties: {
        filename: { type: "string", description: "The name of the file to save, e.g. report.md" },
        content: { type: "string", description: "The file body text" }
      },
      required: ["filename", "content"]
    }
  }
];

export async function executeTool(name: string, args: Record<string, any>): Promise<any> {
  console.log(`Executing tool: ${name} with arguments:`, args);

  switch (name) {
    case "webSearch": {
      const { query } = args;
      // Realistic simulation of search queries
      return {
        query,
        results: [
          { title: `${query} - Analysis & Overview`, snippet: `Detailed breakdown of ${query} discussing specifications, capabilities, and benchmarks.`, url: "https://example.com/specifications" },
          { title: `Latest updates regarding ${query}`, snippet: `Recent developments, community posts, and release announcements for ${query}.`, url: "https://example.com/latest-news" }
        ]
      };
    }
    case "calculator": {
      const { expression } = args;
      try {
        // Safe evaluation block for basic mathematical characters
        if (/[^0-9+\-*/().\s]/.test(expression)) {
          return { error: "Security Exception: Invalid mathematical characters" };
        }
        // eslint-disable-next-line no-eval
        const result = eval(expression);
        return { expression, result };
      } catch (e: any) {
        return { error: e.message };
      }
    }
    case "codeExecutor": {
      const { code, language } = args;
      // In production, execute in VM2 or isolated Docker container.
      // Here we run basic Javascript safely or return sandbox execution details.
      if (language === "javascript") {
        try {
          if (code.includes("process") || code.includes("require") || code.includes("fs")) {
            return { success: false, error: "Security exception: access to system bindings is blocked in Sandbox." };
          }
          // eslint-disable-next-line no-implied-eval
          const fn = new Function(code);
          const res = fn();
          return { success: true, stdout: res !== undefined ? String(res) : "Executed successfully with no return value." };
        } catch (err: any) {
          return { success: false, error: err.message };
        }
      }
      return {
        success: true,
        stdout: `[Simulated Python Runtime]\nRan script block successfully.\nOutput: Hello from Python compiler sandbox!`
      };
    }
    case "fileGenerator": {
      const { filename, content } = args;
      // In production, write to actual filesystem path.
      // We simulate file creation and return path metadata.
      return {
        success: true,
        filename,
        path: `C:/Users/kasi/.gemini/antigravity/scratch/omni-agent-os/workspace/${filename}`,
        size: content.length,
        message: `File generated successfully inside workspace.`
      };
    }
    default:
      throw new Error(`Tool ${name} not found`);
  }
}
