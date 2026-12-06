import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { isStaleMessage, maxMessageAgeMinutes } from '../../src/utils/messageFreshness';

const NOW = 1_800_000_000_000;
const secondsAgo = (s: number) => Math.floor(NOW / 1000) - s;

describe('isStaleMessage', () => {
  test('mensagem recente e respondida', () => {
    assert.equal(isStaleMessage(secondsAgo(60), NOW, 30), false);
  });

  test('mensagem mais velha que o limite nao e respondida', () => {
    assert.equal(isStaleMessage(secondsAgo(31 * 60), NOW, 30), true);
    assert.equal(isStaleMessage(secondsAgo(21 * 60 * 60), NOW, 30), true);
  });

  test('aceita texto e Long; sem data valida vale como recente', () => {
    assert.equal(isStaleMessage(String(secondsAgo(3600)), NOW, 30), true);
    assert.equal(isStaleMessage({ toNumber: () => secondsAgo(3600) }, NOW, 30), true);
    assert.equal(isStaleMessage(undefined, NOW, 30), false);
    assert.equal(isStaleMessage(0, NOW, 30), false);
  });

  test('limite 0 desliga a protecao', () => {
    assert.equal(isStaleMessage(secondsAgo(86400), NOW, 0), false);
  });

  test('o limite vem de CHATBOT_MAX_MESSAGE_AGE_MINUTES (padrao 30)', () => {
    const before = process.env.CHATBOT_MAX_MESSAGE_AGE_MINUTES;
    try {
      delete process.env.CHATBOT_MAX_MESSAGE_AGE_MINUTES;
      assert.equal(maxMessageAgeMinutes(), 30);
      process.env.CHATBOT_MAX_MESSAGE_AGE_MINUTES = '120';
      assert.equal(maxMessageAgeMinutes(), 120);
      process.env.CHATBOT_MAX_MESSAGE_AGE_MINUTES = 'abc';
      assert.equal(maxMessageAgeMinutes(), 30);
    } finally {
      if (before === undefined) delete process.env.CHATBOT_MAX_MESSAGE_AGE_MINUTES;
      else process.env.CHATBOT_MAX_MESSAGE_AGE_MINUTES = before;
    }
  });
});
