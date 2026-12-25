import { describe, expect, it } from 'vitest';
import { isNewer } from './update';

describe('nieuwe versie', () => {
  it('vraagt alleen om een update als het nummer op de website hoger is', () => {
    expect(isNewer('{"nummer": 1050}\n', 1049)).toBe(true);
    expect(isNewer('{"nummer": 1050}', 1050)).toBe(false);
    expect(isNewer('{"nummer": 1050}', 1051)).toBe(false);
  });
  it('blokkeert de app nooit door een vreemd antwoord', () => {
    for (const answer of ['', '<html>Log in op de wifi</html>', '{"nummer": "9999"}', '{"nummer": 99999999999}', '{"nummer": -5}', 'null']) expect(isNewer(answer, 1), answer).toBe(false);
  });
});
