import { db } from "@/lib/db/client";

/**
 * The catalogue schema as a Mermaid `erDiagram`, read out of SQLite itself.
 *
 * Generated from `PRAGMA table_info` / `foreign_key_list` rather than written
 * by hand, so the diagram cannot drift from the database the storefront is
 * actually reading: add a column to `scripts/seed.ts`, reseed, and the
 * picture changes with it. Row counts come from the same connection, which is
 * why the diagram says 16 products rather than claiming nothing about size.
 *
 * Served as text from `/api/schema.mmd` and rendered at `/mermaid.html`.
 */

type TableInfoRow = {
  name: string;
  type: string;
  notnull: number;
  pk: number;
  dflt_value: string | null;
};

type ForeignKeyRow = { table: string; from: string; to: string };

/** Mermaid attribute names allow no spaces or punctuation beyond `_`. */
const safe = (value: string) => value.replace(/[^A-Za-z0-9_]/g, "_");

function tableNames(): string[] {
  return (
    db()
      .prepare(
        `SELECT name FROM sqlite_master
         WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
         ORDER BY name`,
      )
      .all() as unknown as { name: string }[]
  ).map((row) => row.name);
}

export function schemaDiagram(): string {
  const tables = tableNames();
  const lines: string[] = [
    "%% Generated from the live SQLite schema by src/lib/db/schema-diagram.ts.",
    "%% Do not edit: reseed (npm run db:seed) and reload instead.",
    "erDiagram",
  ];

  // Relationships first, so the reader meets the shape before the columns.
  for (const table of tables) {
    const keys = db()
      .prepare(`PRAGMA foreign_key_list(${table})`)
      .all() as unknown as ForeignKeyRow[];
    for (const key of keys) {
      lines.push(
        `    ${key.table.toUpperCase()} ||--o{ ${table.toUpperCase()} : "${key.from} → ${key.to}"`,
      );
    }
  }

  for (const table of tables) {
    const columns = db()
      .prepare(`PRAGMA table_info(${table})`)
      .all() as unknown as TableInfoRow[];
    const keys = db()
      .prepare(`PRAGMA foreign_key_list(${table})`)
      .all() as unknown as ForeignKeyRow[];
    const foreign = new Set(keys.map((key) => key.from));
    const rows = (
      db().prepare(`SELECT count(*) AS n FROM ${table}`).get() as { n: number }
    ).n;

    lines.push(`    ${table.toUpperCase()} {`);
    for (const column of columns) {
      const marks = [
        column.pk ? "PK" : "",
        foreign.has(column.name) ? "FK" : "",
      ]
        .filter(Boolean)
        .join(",");
      // The comment carries what Mermaid has no syntax for: nullability and
      // the default, both of which decide how a client must read the field.
      const notes = [
        column.notnull || column.pk ? "required" : "nullable",
        column.dflt_value !== null ? `default ${column.dflt_value}` : "",
      ]
        .filter(Boolean)
        .join(", ");
      lines.push(
        `        ${column.type || "ANY"} ${safe(column.name)}${marks ? ` ${marks}` : ""} "${notes}"`,
      );
    }
    lines.push(`    }`);
    lines.push(`    %% ${table}: ${rows} rows`);
  }

  return lines.join("\n") + "\n";
}
