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

describe('브리지 스크롤 방향', () => {
  /** 브리지 스크립트를 가짜 창에서 돌려 부모로 보낸 방향만 모은다 */
  function runBridge() {
    const body = prepareStaticHtml('').replace(/<\/?script>/g, '');
    const sent: string[] = [];
    let onScroll = () => {};
    const fakeWindow = {
      scrollY: 0,
      addEventListener: (type: string, fn: () => void) => {
        if (type === 'scroll') onScroll = fn;
      },
    };
    const fakeDocument = { addEventListener: () => {} };
    const fakeParent = {
      postMessage: (msg: { type: string; direction: string }) =>
        sent.push(msg.direction),
    };
    new Function('window', 'document', 'parent', body)(
      fakeWindow,
      fakeDocument,
      fakeParent,
    );
    const scrollTo = (y: number) => {
      fakeWindow.scrollY = y;
      onScroll();
    };
    return { sent, scrollTo };
  }

  it('아래로 내리면 DOWN, 다시 올리면 UP 을 한 번씩만 보낸다', () => {
    const { sent, scrollTo } = runBridge();
    scrollTo(100);
    scrollTo(200);
    scrollTo(150);
    scrollTo(100);
    expect(sent).toEqual(['DOWN', 'UP']);
  });

  it('6px 미만 흔들림은 방향을 바꾸지 않는다', () => {
    const { sent, scrollTo } = runBridge();
    scrollTo(100);
    scrollTo(97);
    expect(sent).toEqual(['DOWN']);
  });

  it('맨 위로 돌아오면 UP 이다', () => {
    const { sent, scrollTo } = runBridge();
    scrollTo(50);
    scrollTo(48);
    scrollTo(0);
    expect(sent).toEqual(['DOWN', 'UP']);
  });
});
