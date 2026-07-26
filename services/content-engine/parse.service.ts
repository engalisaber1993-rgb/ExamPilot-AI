/**
 * Universal Content Engine — parse stage.
 * Delegates to format-specific parsers via the parser registry.
 * Stub parsers return structural placeholders until OCR/AI is implemented.
 */

import type { ContentParser, ParserContext, ParserRegistry } from "./parser.interface";
import { createParserRegistry } from "./parser.interface";
import type {
  ImportedDocument,
  ParsedDocument,
  ParsedSection,
  StageResult,
} from "@/types/content";
import { ContentSource, PipelineStage } from "@/types/content";

function createStubParser(sourceType: ContentSource): ContentParser {
  return {
    sourceType,
    canParse: (request) => request.source === sourceType,
    async parse(document, context): Promise<StageResult<ParsedDocument>> {
      const start = Date.now();
      const lines = document.rawContent
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean);

      const sections: ParsedSection[] = lines.map((line, index) => ({
        id: `${context.importId}-section-${index}`,
        title: line.slice(0, 80),
        content: line,
        level: 1,
        children: [],
      }));

      const parsed: ParsedDocument = {
        importId: context.importId,
        title: document.request.filename ?? `Import ${context.importId}`,
        sections:
          sections.length > 0
            ? sections
            : [
                {
                  id: `${context.importId}-section-0`,
                  title: "Content",
                  content: document.rawContent,
                  level: 1,
                  children: [],
                },
              ],
        rawText: document.rawContent,
        parsedAt: new Date().toISOString(),
      };

      return {
        stage: PipelineStage.PARSE,
        success: true,
        data: parsed,
        errors: [],
        warnings: [
          `Using stub parser for ${sourceType} — replace with format-specific implementation`,
        ],
        durationMs: Date.now() - start,
      };
    },
  };
}

const defaultRegistry: ParserRegistry = createParserRegistry(
  Object.values(ContentSource).map(createStubParser)
);

export const parseService = {
  registry: defaultRegistry,

  registerParser(parser: ContentParser): void {
    this.registry.set(parser.sourceType, parser);
  },

  async parse(
    document: ImportedDocument,
    context: ParserContext
  ): Promise<StageResult<ParsedDocument>> {
    const start = Date.now();
    const parser = this.registry.get(document.request.source);

    if (!parser) {
      return {
        stage: PipelineStage.PARSE,
        success: false,
        errors: [
          {
            code: "PARSER_NOT_FOUND",
            message: `No parser registered for source: ${document.request.source}`,
            stage: PipelineStage.PARSE,
            recoverable: false,
          },
        ],
        warnings: [],
        durationMs: Date.now() - start,
      };
    }

    if (!parser.canParse(document.request)) {
      return {
        stage: PipelineStage.PARSE,
        success: false,
        errors: [
          {
            code: "PARSER_REJECTED",
            message: `Parser for ${document.request.source} cannot handle this request`,
            stage: PipelineStage.PARSE,
            recoverable: false,
          },
        ],
        warnings: [],
        durationMs: Date.now() - start,
      };
    }

    return parser.parse(document, context);
  },
} as const;
