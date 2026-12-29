/**
 * 업로드된 HTML 안에 넣는 스크립트. iframe 은 sandbox(origin 없음)라 부모와는 postMessage 로만 말한다.
 * - 일반 링크는 iframe 안이 아니라 최상위 창에서 열리게 target=_top 을 붙인다
 * - #앵커는 iframe 안에서 스크롤한다. srcdoc 의 기준 주소가 부모 주소라 그냥 두면 iframe 이 사이트 전체를 다시 띄운다
 * - 버튼·링크 클릭을 부모로 넘긴다. iframe 안은 쿠키가 없어 GA 가 돌지 않는다. data-track-* 가 없어도 글자로 구분한다
 * - 스크롤이 25·50·75·100% 에 처음 닿으면 부모에 알린다. 바깥 창은 스크롤이 없어 GTM 스크롤 트리거로 잴 수 없다
 * - 스크롤 방향이 바뀌면 부모에 알린다. 부모는 아래로 가면 사이트 헤더를 숨긴다.
 *   기준은 사이트 useScrollDirection 과 같다: 6px 미만 변화는 무시하고, 맨 위면 늘 UP
 */
const BRIDGE_SCRIPT = `<script>(function(){
document.addEventListener('click',function(e){
  var el=e.target&&e.target.closest?e.target:null;if(!el)return;
  var t=el.closest('[data-track-target]')||el.closest('a[href],button,[role="button"],input[type="submit"],input[type="button"]');
  if(t){
    var text=(t.getAttribute('aria-label')||t.innerText||t.value||t.textContent||'').replace(/\\s+/g,' ').trim().slice(0,100);
    parent.postMessage({__staticPage:1,type:'track',data:Object.assign({},t.dataset),text:text,href:t.getAttribute('href')||''},'*');
  }
  var a=el.closest('a[href]');if(!a)return;
  var href=a.getAttribute('href');
  if(href.charAt(0)==='#'){
    e.preventDefault();
    var target=href.length>1&&document.getElementById(decodeURIComponent(href.slice(1)));
    if(target)target.scrollIntoView({behavior:'smooth'});else window.scrollTo({top:0,behavior:'smooth'});
    return;
  }
  if(!a.target)a.target='_top';
},true);
var lastY=0,dir='UP',depths=[25,50,75,100];
window.addEventListener('scroll',function(){
  var y=Math.max(0,window.scrollY);
  var percent=(y+window.innerHeight)/document.documentElement.scrollHeight*100;
  while(depths.length&&percent+0.5>=depths[0])parent.postMessage({__staticPage:1,type:'depth',depth:depths.shift()},'*');
  if(y>0&&Math.abs(y-lastY)<6)return;
  var d=y<=0?'UP':y>lastY?'DOWN':y<lastY?'UP':dir;
  lastY=y;
  if(d!==dir){dir=d;parent.postMessage({__staticPage:1,type:'scroll',direction:d},'*');}
},{passive:true});
})();</script>`;

// 마지막 </body> 앞에 넣는다. 원래 태그는 대소문자까지 그대로 둔다
const LAST_BODY_CLOSE = /<\/body>(?![\s\S]*<\/body>)/i;

export function prepareStaticHtml(html: string) {
  return LAST_BODY_CLOSE.test(html)
    ? html.replace(LAST_BODY_CLOSE, (tag) => BRIDGE_SCRIPT + tag)
    : html + BRIDGE_SCRIPT;
}
