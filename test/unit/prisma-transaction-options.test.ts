import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PRISMA_TRANSACTION_OPTIONS } from '../../src/api/repository/prisma-adapter';

test('transacoes do Prisma esperam o Neon acordar (mais que o padrao de 2 s / 5 s)', () => {
  assert.ok(PRISMA_TRANSACTION_OPTIONS.maxWait >= 10_000);
  assert.ok(PRISMA_TRANSACTION_OPTIONS.timeout >= 15_000);
  assert.ok(PRISMA_TRANSACTION_OPTIONS.timeout >= PRISMA_TRANSACTION_OPTIONS.maxWait);
});
