export type VerificationStatus = "formalizado_auditado" | "ingestado_canonico";

export interface ModificationRecord {
  norma_modificatoria: string;
  articulo_modificatorio: string | null;
  fecha_publicacion: string;
  fecha_vigencia: string;
  tipo_cambio: string;
  resumen: string;
  fuente_url: string | null;
}

export interface Inciso {
  id: string;
  label: string;
  texto: string;
  sub_incisos: Inciso[];
  modificatorias: ModificationRecord[];
}

export interface Article {
  numero: string;
  epigrafe: string;
  texto: string;
  incisos: Inciso[];
  fecha_vigencia: string;
  vigente: boolean;
  modificatorias: ModificationRecord[];
  lean_symbol: string | null;
}

export interface Chapter {
  numero: string;
  titulo: string;
  articulos: Article[];
}

export interface Title {
  numero: string;
  titulo: string;
  capitulos: Chapter[];
  articulos_directos: Article[];
}

export interface DisposicionComplementaria {
  categoria: string;
  numero: string;
  texto: string;
  fecha_vigencia: string | null;
}

export interface NormMetadata {
  id: string;
  codigo_oficial: string;
  titulo: string;
  tipo: string;
  entidad_emisora: string;
  fecha_publicacion: string;
  fecha_vigencia: string;
  fecha_corte: string;
  fuente_oficial: string;
  fuente_url: string;
  archivo_raw: string;
}

export interface CanonicalLaw {
  schema_version: string;
  metadata: NormMetadata;
  titulos: Title[];
  disposiciones_complementarias: DisposicionComplementaria[];
  historial_modificatorias: ModificationRecord[];
}

export interface LeanFileArtifact {
  path: string;
  role: "law" | "audit" | "core";
  lines: number;
  theorem_count: number;
  content: string;
}

export interface ArticleTraceability {
  lean_file: string;
  symbol: string;
  leaf_symbol: string;
  start_line: number;
  end_line: number;
}

export interface LawBundleEntry {
  id: string;
  registry_status: string;
  verification_status: VerificationStatus;
  source_format: string;
  canonical: CanonicalLaw;
  lean_files: LeanFileArtifact[];
  article_traceability: Record<string, ArticleTraceability>;
  cve_ids: string[];
  stats: {
    articles: number;
    incisos: number;
    theorems: number;
    cves: number;
  };
}

export interface LeanProofExcerpt {
  file: string;
  theorem_name: string;
  start_line: number;
  end_line: number;
  code: string;
}

export type CveSeverity = "critica" | "alta" | "media" | "baja";
export type CveCategory =
  | "contradiccion"
  | "vacio_legal"
  | "error_plazo"
  | "descalce_aritmetico"
  | "regresion_modificatoria";

export interface CveBundleEntry {
  cve_id: string;
  titulo: string;
  severidad: CveSeverity;
  categoria: CveCategory;
  ley_id: string;
  norma_oficial: string;
  articulos_afectados: string[];
  invariante_violado: string;
  descripcion: string;
  contraejemplo: Record<string, string | number | boolean>;
  archivo_lean: string;
  teorema_lean: string;
  comando_verificacion: string;
  fecha_deteccion: string;
  estado: "verificado" | "conjetura";
  recomendacion_legislativa: string;
  lean_proof_excerpt: LeanProofExcerpt;
  markdown_report: string;
}

export interface AmendmentPatch {
  article_numero: string;
  inciso_id: string | null;
  texto_anterior: string;
  texto_nuevo: string;
  lean_file: string;
  lean_target_snippet: string;
  lean_replacement_snippet: string;
}

export interface AmendmentBundleEntry {
  proposal: {
    amendment_id: string;
    norma_propuesta: string;
    ley_afectada_id: string;
    audit_module: string;
    fecha_propuesta: string;
    descripcion: string;
    patches: AmendmentPatch[];
  };
  report_markdown: string | null;
}

export interface LexVerifyBundle {
  schema_version: string;
  summary: {
    lean_toolchain: string;
    total_laws: number;
    formalized_laws: number;
    auto_ingested_laws: number;
    total_articles: number;
    total_cves: number;
    total_theorems: number;
    sorry_count: number;
  };
  laws: LawBundleEntry[];
  cves: CveBundleEntry[];
  amendments: AmendmentBundleEntry[];
}
