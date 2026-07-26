/**
 * Universal Content Engine — parser plugin interface.
 * Each source format (PDF, DOCX, etc.) implements this contract.
 * OCR and AI parsing are future implementations — not wired yet.
 */

import type { ContentSource } from "@/types/content";
import type {
  ContentImportRequest,
  ImportedDocument,
  ParsedDocument,
  StageResult,
} from "@/types/content";

/** Context passed to parsers during the parse stage. */
export type ParserContext = {
  importId: string;
  language: string;
  programId: string;
};

/** Contract every format-specific parser must satisfy. */
export interface ContentParser {
  /** Source format this parser handles */
  readonly sourceType: ContentSource;

  /** Whether this parser can handle the given import request */
  canParse(request: ContentImportRequest): boolean;

  /** Parse imported raw content into a structured document tree */
  parse(
    document: ImportedDocument,
    context: ParserContext
  ): Promise<StageResult<ParsedDocument>>;
}

/** Registry of available parsers — populated as format support is added. */
export type ParserRegistry = Map<ContentSource, ContentParser>;

/** Factory for creating parser registries with optional custom parsers. */
export function createParserRegistry(
  parsers: ContentParser[] = []
): ParserRegistry {
  const registry: ParserRegistry = new Map();
  for (const parser of parsers) {
    registry.set(parser.sourceType, parser);
  }
  return registry;
}
