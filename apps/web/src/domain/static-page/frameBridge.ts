/**
 * 업로드된 HTML 안에 넣는 스크립트. iframe 은 sandbox(origin 없음)라 부모와는 postMessage 로만 말한다.
 * - height: 문서 높이가 바뀔 때마다 알린다 (auto 모드에서 iframe 높이를 맞춘다).
 *   iframe 이 부모의 hydration 보다 먼저 로드되면 첫 보고를 놓치므로, 부모의 viewport 메시지를 받으면 다시 보고한다
 * - scroll: #앵커 클릭. iframe 자체 스크롤이 없으면(auto) 부모가 대신 스크롤한다
 * - track: data-track-* 클릭을 부모의 dataLayer 로 넘긴다 (iframe 안은 쿠키가 없어 GA 가 못 돈다)
 * - 일반 링크는 iframe 안이 아니라 최상위 창에서 열리게 target=_top 을 붙인다
 */
const BRIDGE_SCRIPT = `<script>(function(){
var post=function(m){m.__staticPage=1;parent.postMessage(m,'*');};
var last=0;
function report(){var h=Math.ceil(document.documentElement.scrollHeight);if(h!==last){last=h;post({type:'height',height:h});}}
if(window.ResizeObserver){new ResizeObserver(report).observe(document.documentElement);}
window.addEventListener('load',report);report();
window.addEventListener('message',function(e){
  if(e.source!==parent||!e.data||e.data.type!=='viewport')return;
  document.documentElement.style.setProperty('--pvh',(e.data.height/100)+'px');
  last=0;report();
});
document.addEventListener('click',function(e){
  var el=e.target&&e.target.closest?e.target:null;if(!el)return;
  var t=el.closest('[data-track-target]');
  if(t){post({type:'track',data:Object.assign({},t.dataset),href:t.getAttribute('href')||''});}
  var a=el.closest('a[href]');if(!a)return;
  var href=a.getAttribute('href');
  if(href.charAt(0)==='#'){
    var target=document.getElementById(decodeURIComponent(href.slice(1)));
    if(!target)return;
    e.preventDefault();
    var se=document.scrollingElement;
    if(se.scrollHeight>window.innerHeight+1){target.scrollIntoView({behavior:'smooth'});}
    else{post({type:'scroll',top:target.getBoundingClientRect().top});}
    return;
  }
  if(!a.target)a.target='_top';
},true);
})();</script>`;

/**
 * auto 모드에서는 iframe 높이 = 문서 높이라 100vh 가 문서 전체 높이가 되고, 높이를 맞출수록 다시 커진다.
 * <style> 과 style 속성 안의 vh 를 부모 화면 높이 기준 변수로 바꿔 그 고리를 끊는다.
 * 외부 CSS 파일·런타임에 만들어지는 스타일(Tailwind CDN 등)은 바꾸지 못한다.
 */
const VH_PATTERN = /(-?\d*\.?\d+)[dls]?vh\b/g;
const replaceVh = (css: string) =>
  css.replace(VH_PATTERN, (_, n) => `calc(var(--pvh, 8px) * ${n})`);

export function prepareStaticHtml(
  html: string,
  { rewriteVh }: { rewriteVh: boolean },
) {
  let out = html;
  if (rewriteVh) {
    out = out
      .replace(
        /(<style[^>]*>)([\s\S]*?)(<\/style>)/gi,
        (_, open, css, close) => open + replaceVh(css) + close,
      )
      .replace(/style="([^"]*)"/gi, (_, css) => `style="${replaceVh(css)}"`);
  }
  return /<\/body>/i.test(out)
    ? out.replace(/<\/body>/i, `${BRIDGE_SCRIPT}</body>`)
    : out + BRIDGE_SCRIPT;
}
