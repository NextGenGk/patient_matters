import postgres from 'postgres';

const globalForPostgres = globalThis as unknown as {
  sql: postgres.Sql | undefined;
};

function createSqlClient(): postgres.Sql {
  if (globalForPostgres.sql) return globalForPostgres.sql;

  const rawDbUrl = (process.env.DATABASE_URL || '').replace(/^['"]|['"]$/g, '').trim();
  if (!rawDbUrl) {
    throw new Error('DATABASE_URL environment variable is not configured');
  }
  const dbUrl = new URL(rawDbUrl);
  const isLocalDb =
    ['localhost', '127.0.0.1', '::1'].includes(dbUrl.hostname) ||
    dbUrl.hostname.startsWith('192.168.') ||
    dbUrl.hostname.startsWith('10.') ||
    dbUrl.searchParams.get('sslmode') === 'disable';

  let host = dbUrl.hostname;
  let port = Number(dbUrl.port) || 5432;
  let username = dbUrl.username;

  // Supabase CLOUD direct connection host (`db.<ref>.supabase.co:5432`) only has IPv6 AAAA DNS records.
  // Serverless platforms like Vercel (AWS Lambda) do not have outbound IPv6 routing, causing TCP
  // connection attempts to hang until timeout. Auto-rewrite to the IPv4 transaction pooler.
  // (No-op for self-hosted/local URLs.)
  if (host.startsWith('db.') && host.endsWith('.supabase.co')) {
    const projectRef = host.replace(/^db\./, '').replace(/\.supabase\.co$/, '');
    host = 'aws-0-ap-south-1.pooler.supabase.com';
    port = 6543;
    if (username === 'postgres') {
      username = `postgres.${projectRef}`;
    }
  }

  const client = postgres({
    host,
    port,
    database: dbUrl.pathname.replace(/^\//, ''),
    username,
    password: decodeURIComponent(dbUrl.password),
    // Local/self-hosted Docker Supabase does NOT support TLS; cloud requires SSL
    ssl: isLocalDb ? false : { rejectUnauthorized: false },
    // Supabase transaction pooler (port 6543 / PgBouncer) does not support prepared statements
    prepare: false,
    max: 3,
    idle_timeout: 20,
    max_lifetime: 60 * 5,
    connect_timeout: 5,
    keep_alive: 30,
  });

  globalForPostgres.sql = client;
  return client;
}

const sqlProxyTarget = (() => {}) as unknown as postgres.Sql;
const sql = new Proxy(sqlProxyTarget, {
  apply(_target, _thisArg, args) {
    return Reflect.apply(createSqlClient() as unknown as (...a: unknown[]) => unknown, undefined, args);
  },
  get(_target, prop) {
    const client = createSqlClient();
    const value = Reflect.get(client as object, prop, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

export interface AdherenceRefreshResult {
  ok: boolean;
  refreshed: boolean;
}

/**
 * Trigger an event-driven refresh of `public.adherence_progress_summary`
 * strictly after an adherence/prescription write transaction commits.
 * Never throws: a secondary MV refresh failure must not fail a committed clinical write.
 */
export async function refreshAdherenceSummaryIfDirty(
  context = 'api',
  executor: postgres.Sql = sql
): Promise<AdherenceRefreshResult> {
  try {
    const [row] = await executor`
      SELECT public.refresh_adherence_summary_if_dirty(false) AS refreshed
    `;
    return { ok: true, refreshed: Boolean(row?.refreshed) };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[MVRefresh] adherence_progress_summary refresh failed (${context}):`, msg);
    return { ok: false, refreshed: false };
  }
}

export default sql;
