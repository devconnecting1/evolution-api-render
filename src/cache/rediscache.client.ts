import { CacheConf, CacheConfRedis, configService } from '@config/env.config';
import { Logger } from '@config/logger.config';
import { createClient, RedisClientType } from 'redis';

class Redis {
  private logger = new Logger('Redis');
  private client: RedisClientType = null;
  private conf: CacheConfRedis;
  private connected = false;

  constructor() {
    this.conf = configService.get<CacheConf>('CACHE')?.REDIS;
  }

  /** The client created by `getConnection`, if any, without connecting (for health checks). */
  peek(): RedisClientType | null {
    return this.client;
  }

  /**
   * Um cliente so por processo. Antes, cada erro marcava `connected = false` e a proxima chamada criava outro
   * cliente: os antigos ficavam abertos (vazando conexoes no Key Value) e os caches que ja tinham pego o cliente
   * antigo continuavam presos nele. Agora o proprio node-redis reconecta o mesmo cliente, com espera crescente,
   * e o ping periodico derruba conexoes mortas em vez de deixar comandos parados na fila.
   */
  getConnection(): RedisClientType {
    if (this.client) {
      return this.client;
    }

    this.client = createClient({
      url: this.conf.URI,
      pingInterval: 60_000,
      socket: {
        connectTimeout: 10_000,
        reconnectStrategy: (retries) => Math.min(500 * 2 ** retries, 30_000),
      },
    });

    this.client.on('connect', () => {
      this.logger.verbose('redis connecting');
    });

    this.client.on('ready', () => {
      this.logger.verbose('redis ready');
      this.connected = true;
    });

    this.client.on('error', (error) => {
      if (this.connected) this.logger.error(`redis disconnected: ${error?.message ?? error}`);
      this.connected = false;
    });

    this.client.on('reconnecting', () => {
      this.logger.verbose('redis reconnecting');
    });

    this.client.on('end', () => {
      this.logger.verbose('redis connection ended');
      this.connected = false;
    });

    this.client.connect().catch((e) => {
      this.connected = false;
      this.logger.error('redis connect exception caught: ' + (e?.message ?? e));
    });

    return this.client;
  }

  /** Se o cliente esta pronto para comandos (para checagens de saude). */
  isReady(): boolean {
    return this.connected;
  }
}

export const redisClient = new Redis();
