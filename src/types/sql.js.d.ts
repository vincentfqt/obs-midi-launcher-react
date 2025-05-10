declare module "sql.js" {
  export interface SqlJsExecResult {
    columns: string[];
    values: unknown[][];
  }
  export interface Database {
    exec(sql: string): SqlJsExecResult[];
    run(sql: string, params?: unknown[]): void;
    export(): Uint8Array;
    close(): void;
  }
  export interface SqlJsStatic {
    Database: new (data?: Uint8Array) => Database;
    [key: string]: unknown;
  }
  const initSqlJs: (config?: {
    locateFile?: (file: string) => string;
  }) => Promise<SqlJsStatic>;
  export default initSqlJs;
}
