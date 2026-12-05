import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaPg } from '@prisma/adapter-pg';

/** Conexao aceita pelo adapter do pg: URL, pool ou configuracao do driver. */
type PgConnection = ConstructorParameters<typeof PrismaPg>[0];
/** Conexao aceita pelo adapter do mariadb: URL, pool ou configuracao do driver. */
type MariaDbConnection = ConstructorParameters<typeof PrismaMariaDb>[0];

/** URL de conexao ou um pool/configuracao ja criado para o driver do banco. */
export type PrismaConnection = PgConnection | MariaDbConnection;

/**
 * Prazos das transacoes do Prisma (o padrao e 2 s para abrir e 5 s para concluir).
 * O Neon gratuito desliga o banco quando fica parado e leva alguns segundos para religar; com a
 * CPU pequena do Render Free, a gravacao das chaves do WhatsApp passava dos 5 s e travava a API.
 */
export const PRISMA_TRANSACTION_OPTIONS = { maxWait: 15_000, timeout: 20_000 } as const;

/**
 * No Prisma 7 o cliente usa driver adapters. O MySQL usa o adapter do mariadb (ele reescreve
 * `mysql://` para `mariadb://`); os demais provedores usam o pg.
 */
export function createPrismaAdapter(provider: string, connection: PrismaConnection) {
  if (provider === 'mysql') {
    return new PrismaMariaDb(connection as MariaDbConnection);
  }

  return createPgAdapter(connection as PgConnection);
}

/**
 * O pg nao entende `?schema=` nem `?pgbouncer=`: o schema vira opcao do adapter e os dois saem
 * da connection string (o bouncer fica so na URL de runtime).
 */
function createPgAdapter(connection: PgConnection) {
  if (typeof connection !== 'string') {
    return new PrismaPg(connection);
  }

  try {
    const url = new URL(connection);
    const schema = url.searchParams.get('schema') ?? undefined;
    url.searchParams.delete('schema');
    url.searchParams.delete('pgbouncer');

    return new PrismaPg({ connectionString: url.toString() }, schema ? { schema } : undefined);
  } catch {
    return new PrismaPg(connection);
  }
}
