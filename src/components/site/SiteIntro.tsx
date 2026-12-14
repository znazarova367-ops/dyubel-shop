import { EMBLEM_FLAME, EMBLEM_SNOW, EMBLEM_VIEWBOX } from "@/lib/emblem";

/**
 * Saytga kirish animatsiyasi (oq fonda logotip yig'iladi, ~2 soniya).
 * - Faqat sessiyadagi birinchi kirishda; /pay/ sahifalarida, botlarda va "kam harakat" sozlamasida chiqmaydi.
 * - Ekranga bosilsa darrov yopiladi.
 * - Sayt mazmuni ostida to'liq chiziladi — qidiruv tizimlari uchun hech narsa yashirilmaydi.
 * Qaror sahifa chizilishidan oldin qabul qilinadi (skript overlay'dan oldin), shuning uchun qayta kirganda "miltillash" bo'lmaydi.
 */
const SCRIPT = `(function(){var h=document.documentElement;try{
var u=navigator.userAgent||"";
if(sessionStorage.getItem("ws-intro")||/\\/pay\\//.test(location.pathname)||navigator.webdriver||/bot|crawl|spider|lighthouse|headless|preview/i.test(u)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
sessionStorage.setItem("ws-intro","1");
}catch(e){return}
h.classList.add("ws-intro-on");
var fin=false;function done(){if(fin)return;fin=true;h.classList.remove("ws-intro-on")}
document.addEventListener("animationend",function(e){if(e.target&&e.target.id==="ws-intro")done()});
document.addEventListener("click",function(e){var t=e.target;if(t&&t.closest&&t.closest("#ws-intro")){h.classList.add("ws-intro-skip");setTimeout(done,260)}},true);
setTimeout(done,4000);
})();`;

export function SiteIntro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div id="ws-intro" aria-hidden="true">
        <div className="wsi-stack">
          <div className="wsi-row">
            <span className="wsi-w wsi-wool">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/intro-wool.svg" alt="" width={169} height={70} />
            </span>
            <svg className="wsi-em" viewBox={EMBLEM_VIEWBOX}>
              <path className="wsi-snow" fill="#1e1adf" d={EMBLEM_SNOW} />
              <path className="wsi-flame" fill="#e92123" d={EMBLEM_FLAME} />
            </svg>
            <span className="wsi-w wsi-stone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/intro-stone.svg" alt="" width={199} height={70} />
            </span>
          </div>
          <div className="wsi-sub">DYUBEL MARKET</div>
        </div>
      </div>
    </>
  );
}
