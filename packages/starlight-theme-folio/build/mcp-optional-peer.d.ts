/**
 * Fallback ambient type declarations for the OPTIONAL peer `@modelcontextprotocol/server`.
 *
 * Included via triple-slash reference from `build/mcp-server.ts` so TypeScript checks of
 * this package pass in host projects that never install the optional peer (e.g. static
 * sites that do not enable `geo.mcp.serve`). TypeScript prefers the real package
 * declarations automatically whenever `@modelcontextprotocol/server` IS installed.
 */
declare module "@modelcontextprotocol/*" {
  export interface FallbackToolResult {
    content: Array<{ type: "text"; text: string }>;
    structuredContent?: Record<string, unknown>;
    isError?: boolean;
  }

  export class McpServer {
    constructor(
      serverInfo: { name: string; version: string; [key: string]: unknown },
      options?: { instructions?: string; [key: string]: unknown }
    );
    registerTool(
      name: string,
      config: Record<string, unknown>,
      cb: (args: never) => unknown
    ): unknown;
  }

  export function createMcpHandler(
    factory: () => unknown,
    options?: {
      legacy?: "stateless" | "reject";
      onerror?: (error: Error) => void;
      [key: string]: unknown;
    }
  ): { fetch: (request: Request) => Promise<Response> };

  export function isJsonContentType(contentType: string | null): boolean;
}
