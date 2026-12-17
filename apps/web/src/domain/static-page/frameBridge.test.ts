import { prepareStaticHtml } from './frameBridge';

describe('prepareStaticHtml', () => {
  it('</body> 바로 앞에 브리지 스크립트를 넣고 나머지는 그대로 둔다', () => {
    const html = '<html><body><h1>윈터</h1></body></html>';
    const out = prepareStaticHtml(html);

    expect(out.startsWith('<html><body><h1>윈터</h1><script>')).toBe(true);
    expect(out.endsWith('</script></body></html>')).toBe(true);
    expect(out.match(/<script>/g)).toHaveLength(1);
  });

  it('</body> 가 없으면 끝에 붙인다', () => {
    const out = prepareStaticHtml('<h1>조각 HTML</h1>');
    expect(out.startsWith('<h1>조각 HTML</h1><script>')).toBe(true);
  });

  it('대문자 </BODY> 도 찾는다', () => {
    expect(prepareStaticHtml('<BODY>x</BODY>')).toMatch(
      /<script>[\s\S]*<\/script><\/BODY>$/,
    );
  });

  it('본문 안 문자열에 </body> 가 있어도 마지막 </body> 앞에 넣는다', () => {
    const out = prepareStaticHtml(
      '<body><script>var s="</body>";</script></body>',
    );
    expect(out.indexOf('</body>";')).toBeLessThan(
      out.lastIndexOf('<script>(function'),
    );
    expect(out.endsWith('</script></body>')).toBe(true);
  });
});
