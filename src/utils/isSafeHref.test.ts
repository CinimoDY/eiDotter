import { isSafeHref } from './isSafeHref';

describe('isSafeHref', () => {
  describe('relative URLs (no scheme) are safe', () => {
    it('allows absolute-path routes', () => {
      expect(isSafeHref('/path')).toBe(true);
    });

    it('allows hash fragments', () => {
      expect(isSafeHref('#hash')).toBe(true);
    });

    it('allows query strings', () => {
      expect(isSafeHref('?query')).toBe(true);
    });

    it('allows relative ./ paths', () => {
      expect(isSafeHref('./rel')).toBe(true);
    });

    it('allows bare filenames (no scheme, the dot is not a scheme separator)', () => {
      expect(isSafeHref('page.html')).toBe(true);
    });
  });

  describe('allowed schemes', () => {
    it('allows http URLs', () => {
      expect(isSafeHref('http://example.com')).toBe(true);
    });

    it('allows https URLs', () => {
      expect(isSafeHref('https://example.com')).toBe(true);
    });

    it('allows mailto URLs', () => {
      expect(isSafeHref('mailto:user@example.com')).toBe(true);
    });
  });

  describe('blocked schemes', () => {
    it('blocks javascript:', () => {
      expect(isSafeHref('javascript:alert(1)')).toBe(false);
    });

    it('blocks data:', () => {
      expect(isSafeHref('data:text/html,<script>alert(1)</script>')).toBe(false);
    });

    it('blocks vbscript:', () => {
      expect(isSafeHref('vbscript:MsgBox("XSS")')).toBe(false);
    });

    it('blocks blob:', () => {
      expect(isSafeHref('blob:https://example.com/uuid')).toBe(false);
    });

    it('blocks file:', () => {
      expect(isSafeHref('file:///etc/passwd')).toBe(false);
    });
  });

  describe('case-insensitivity and whitespace', () => {
    it('blocks uppercase JAVASCRIPT:', () => {
      expect(isSafeHref('JAVASCRIPT:alert(1)')).toBe(false);
    });

    it('blocks javascript: wrapped in leading/trailing whitespace', () => {
      expect(isSafeHref('  \tjavascript:alert(1)\n  ')).toBe(false);
    });
  });

  describe('empty input', () => {
    it('rejects the empty string', () => {
      expect(isSafeHref('')).toBe(false);
    });

    it('rejects a whitespace-only string', () => {
      expect(isSafeHref('   \t\n')).toBe(false);
    });
  });

  describe('control-character scheme evasion (browsers strip tab/newline/CR)', () => {
    it('blocks javascript: with an embedded tab', () => {
      expect(isSafeHref('jav\tascript:alert(1)')).toBe(false);
    });

    it('blocks javascript: with an embedded newline', () => {
      expect(isSafeHref('java\nscript:alert(1)')).toBe(false);
    });

    it('blocks javascript: with an embedded carriage return', () => {
      expect(isSafeHref('java\rscript:alert(1)')).toBe(false);
    });

    it('blocks data: with an embedded tab', () => {
      expect(isSafeHref('da\tta:text/html,alert(1)')).toBe(false);
    });

    it.each(['\u0000', '\u0001', '\u001f', '\u0001 \u0002', ' \u0001\t'])(
      'blocks javascript: behind leading control characters (%j)',
      lead => {
        expect(isSafeHref(`${lead}javascript:alert(1)`)).toBe(false);
      },
    );

    it('rejects a string of control characters only', () => {
      expect(isSafeHref('\u0000\u0001')).toBe(false);
    });

    it('does not over-block a safe URL or route behind a control character', () => {
      expect(isSafeHref('\u0001https://example.com')).toBe(true);
      expect(isSafeHref('\u0001/path')).toBe(true);
    });

    it('does not over-block a relative path that happens to contain a tab', () => {
      // After stripping control chars the string is still scheme-less → relative → safe.
      expect(isSafeHref('/foo\tbar')).toBe(true);
    });
  });

  describe('extraSchemes option', () => {
    it('blocks tel: by default', () => {
      expect(isSafeHref('tel:+491234')).toBe(false);
    });

    it('allows tel: when passed via extraSchemes', () => {
      expect(isSafeHref('tel:+491234', { extraSchemes: ['tel'] })).toBe(true);
    });

    it('matches extraSchemes case-insensitively', () => {
      expect(isSafeHref('TEL:+491234', { extraSchemes: ['tel'] })).toBe(true);
    });

    it('still blocks schemes not in the extra list', () => {
      expect(isSafeHref('javascript:alert(1)', { extraSchemes: ['tel', 'sms', 'ftp'] })).toBe(
        false,
      );
    });

    it('reproduces the InlineLink allowlist (tel/ftp/sms)', () => {
      const opts = { extraSchemes: ['tel', 'ftp', 'sms'] };
      expect(isSafeHref('tel:+491234', opts)).toBe(true);
      expect(isSafeHref('ftp://host/file', opts)).toBe(true);
      expect(isSafeHref('sms:+491234', opts)).toBe(true);
      expect(isSafeHref('data:text/html,x', opts)).toBe(false);
    });
  });
});
