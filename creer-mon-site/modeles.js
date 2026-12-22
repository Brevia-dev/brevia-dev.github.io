// Les 16 styles de site. rendre(d, src) renvoie {css, corps} ; src(emplacement) donne l'adresse de la photo.
// Tout texte saisi par le visiteur passe par e() : jamais de HTML venant d'un champ ou d'un lien.
const STYLES = {
plein:["Grand angle","Une photo sur tout l'écran"], duo:["Côte à côte","Texte et photo en regard"], ardoise:["Ardoise","Sombre, avec la liste des prix"],
affiche:["Affiche","Le nom en très grand"], revue:["Revue","Élégant, comme un magazine"], mosaique:["Mosaïque","Les photos d'abord"],
direct:["Direct","Le téléphone bien en vue"], cocon:["Cocon","Doux et arrondi"],
carte:["Carte de visite","Tout sur une seule carte, très simple"], diagonale:["Diagonale","Dynamique, tout en biais"], album:["Album photo","Des photos comme collées dans un album"],
journal:["Journal","Comme la une d'un journal"], colonne:["Colonne","Vos coordonnées toujours visibles à gauche"], pop:["Pop","Coloré, avec de gros contours"],
neon:["Néon","Sombre et lumineux, pour le soir"], pellicule:["Pellicule","De grandes photos qui défilent"]
};
const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lum = h => { const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4); return .2126*v[0]+.7152*v[1]+.0722*v[2]; };
const contraste = (a,b) => { const x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
const surFond = h => contraste(h,"#ffffff")>=4.5 || contraste(h,"#ffffff")>contraste(h,"#15130f") ? "#ffffff" : "#15130f";
const melange = (a,b,p) => "#"+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-p)+parseInt(b.slice(i,i+2),16)*p).toString(16).padStart(2,"0")).join("");

const SERIF='"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif', GRO='"Avenir Next",Avenir,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif',
 ETROIT='"Avenir Next Condensed","Arial Narrow","Roboto Condensed","Franklin Gothic Medium",Impact,sans-serif', ROND='"Hiragino Maru Gothic ProN",Quicksand,Nunito,"Trebuchet MS",Candara,sans-serif';

const BASE = `*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth}body{margin:0;background:var(--clair);color:var(--encre);font:17px/1.6 ${GRO};overflow-x:hidden}
img{display:block;width:100%;height:100%;object-fit:cover}h1,h2,h3,p{margin:0;overflow-wrap:break-word}h1,h2,h3{line-height:1.08;text-wrap:balance}a{color:inherit}
.w{max-width:1160px;margin:0 auto;padding-left:24px;padding-right:24px}.sec{padding-top:clamp(52px,7vw,96px);padding-bottom:clamp(52px,7vw,96px)}
.btn{display:inline-block;background:var(--accent);color:var(--suracc);text-decoration:none;font-weight:700;padding:15px 26px;border-radius:var(--r);line-height:1.25}
nav{display:flex;align-items:center;gap:8px 26px;flex-wrap:wrap;padding-top:18px;padding-bottom:18px}nav b{margin-right:auto;font-size:21px;line-height:1.2}nav a{text-decoration:none;font-size:15px}
h2{font-size:clamp(28px,3.6vw,44px);margin-bottom:28px}h3{font-size:21px;margin-bottom:6px}
.g3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:26px}.ph{overflow:hidden;border-radius:var(--r);background:var(--doux)}
.prix{font-weight:700;white-space:nowrap}.duo{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px);align-items:center}
.gal{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.gal .ph{aspect-ratio:4/3}
.ct{background:var(--fonce);color:var(--surfonce)}.ct .g3{gap:34px}.ct h3{font-size:16px;opacity:.72;font-weight:500}.ct p{white-space:pre-line}.ct .btn{margin-top:28px}
footer{background:var(--fonce);color:var(--surfonce);font-size:14px;padding-bottom:24px}footer .w{border-top:1px solid color-mix(in srgb,var(--surfonce) 22%,transparent);padding-top:18px}
@media(max-width:760px){.duo{grid-template-columns:1fr}nav a.l{display:none}.gal{gap:8px}nav b{font-size:19px}}@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`;

const CSS = {
plein:`:root{--dispo:min(100vw - 48px,1112px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:4px}h1,h2,nav b{font-family:${SERIF};font-weight:600}.hero{position:relative;min-height:min(86vh,760px);display:flex;flex-direction:column;color:#fff;background:#111}
.hero>.ph{position:absolute;inset:0;border-radius:0}.hero>.ph::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.5),rgba(0,0,0,.12) 34%,rgba(0,0,0,.78))}
.hero>.w{position:relative;width:100%}.hero .bas{margin-top:auto;padding-bottom:clamp(40px,6vw,76px);padding-top:120px}.hero h1{font-size:min(clamp(42px,7.4vw,92px),calc(var(--dispo)/var(--mot)/0.62));max-width:max(13ch,calc(var(--mot)*.64em))}.hero p{font-size:19px;margin:18px 0 28px}
.sv .ph{aspect-ratio:4/3;margin-bottom:16px}.ap .ph{aspect-ratio:5/4}`,
duo:`:root{--dispo:min(40vw,484px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:10px}h1,h2{letter-spacing:-.025em;font-weight:700}.hero{display:grid;grid-template-columns:1fr 1fr;min-height:620px}.hero .txt{display:flex;flex-direction:column;justify-content:center;padding:56px clamp(24px,5vw,72px) 56px max(24px,calc((100vw - 1112px)/2))}
.hero h1{font-size:min(clamp(38px,5.2vw,68px),calc(var(--dispo)/var(--mot)/0.62));color:var(--fonce)}.hero p{margin:18px 0 30px;font-size:19px}.hero .ph{border-radius:0;min-height:340px}.hero .btn{align-self:flex-start}
.sv .duo{padding:26px 0}.sv .duo:nth-child(odd) .ph{order:2}.sv .ph{aspect-ratio:16/10}.sv h3{font-size:clamp(24px,2.6vw,32px);color:var(--fonce)}.ap{background:var(--doux)}.ap .ph{aspect-ratio:1}h2{color:var(--fonce)}
@media(max-width:760px){.hero{grid-template-columns:1fr;min-height:0}.hero .ph{order:-1;aspect-ratio:4/3;min-height:0}.hero .txt{padding:36px 24px}.sv .duo:nth-child(odd) .ph{order:0}.sv .duo{gap:16px}}`,
ardoise:`:root{--dispo:min(100vw - 48px,1112px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:0}body{background:var(--fonce);color:var(--surfonce)}h1,h2,nav b{font-family:${SERIF};font-weight:500}nav{justify-content:center}.hero .w{text-align:center;padding-top:clamp(36px,5vw,64px)}.hero h1{font-size:min(clamp(44px,8vw,104px),calc(var(--dispo)/var(--mot)/0.6))}.hero p{font-size:20px;margin:14px 0 26px;opacity:.86}
.hero .ph{margin-top:clamp(36px,5vw,60px);height:clamp(280px,46vw,560px)}.liste{columns:2;column-gap:64px}.liste div{break-inside:avoid;padding:18px 0;border-bottom:1px solid color-mix(in srgb,var(--surfonce) 24%,transparent)}
.liste h3{display:flex;gap:16px;justify-content:space-between;font-family:${SERIF};font-size:25px;font-weight:500}.liste p{opacity:.8}.liste .prix{color:var(--accclair)}.sv .gal{margin-top:44px}h2{color:var(--accclair)}.ap .ph{aspect-ratio:4/5;max-height:560px;width:100%}.ap{border-top:1px solid color-mix(in srgb,var(--surfonce) 16%,transparent)}.ct{background:color-mix(in srgb,var(--fonce) 88%,#fff)}
@media(max-width:760px){.liste{columns:1}}`,
affiche:`:root{--dispo:min(100vw - 48px,1112px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:0}h1,h2,nav b,h3{font-family:${ETROIT};font-weight:800;text-transform:uppercase;letter-spacing:-.01em}.hero{background:var(--accent);color:var(--suracc)}.hero h1{font-size:min(min(14.5vw,206px),calc(var(--dispo)/var(--mot)/0.84));line-height:.98;padding:26px 0 24px}
.hero .bas{display:flex;flex-wrap:wrap;gap:20px 40px;align-items:center;justify-content:space-between;padding-bottom:36px}.hero p{font-size:clamp(20px,2.4vw,28px);font-weight:600;max-width:24ch;line-height:1.25}.hero .btn{background:var(--fonce);color:var(--surfonce)}
.hero .img{background:linear-gradient(var(--accent) 50%,var(--clair) 50%)}.hero .ph{height:clamp(260px,42vw,540px)}.sv .lig{display:grid;grid-template-columns:200px 1fr auto;gap:28px;align-items:center;padding:22px 0;border-top:3px solid var(--fonce)}.sv .ph{aspect-ratio:3/2}.sv h3{font-size:clamp(28px,4.4vw,54px);color:var(--fonce)}h2{font-size:clamp(34px,5vw,64px);color:var(--fonce)}.ap .ph{aspect-ratio:1}
.ct h2{color:inherit}.ct h3{text-transform:none;font-family:inherit}@media(max-width:760px){.sv .lig{grid-template-columns:92px 1fr;gap:16px}.sv .prix{grid-column:2}}`,
revue:`:root{--dispo:min(100vw - 48px,1112px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:0}body{font-family:${SERIF};font-size:18px}nav{display:block;text-align:center;border-bottom:1px solid var(--trait);padding-top:14px;padding-bottom:14px}nav a{margin:0 13px;font-size:16px}nav b{display:none}.hero{padding-top:clamp(32px,4.5vw,60px)}.hero h1{font-size:min(clamp(44px,8.2vw,112px),calc(var(--dispo)/var(--mot)/0.6));font-weight:400;text-align:center;letter-spacing:-.03em;color:var(--fonce)}
.hero .sous{display:grid;grid-template-columns:2.1fr 1fr;gap:36px;margin-top:clamp(28px,4vw,52px);align-items:end}.hero .ph{aspect-ratio:16/10}.hero p{font-size:clamp(24px,2.5vw,33px);line-height:1.25;font-style:italic;margin-bottom:24px;color:var(--fonce)}.btn{font-family:${GRO};font-size:16px}
h2{font-weight:400;color:var(--fonce)}.sv .g3{gap:0;border-top:1px solid var(--trait)}.sv article{padding:26px 26px 8px;border-left:1px solid var(--trait)}.sv article:first-child{border-left:0;padding-left:0}.sv .ph{aspect-ratio:4/5;margin-bottom:18px}.sv h3{font-size:26px;font-weight:400}.ap{background:var(--doux)}.ap p.t{font-size:21px;line-height:1.55}.ap .ph{aspect-ratio:4/5;max-height:600px;width:100%}.ct h2{color:inherit}
@media(max-width:760px){.hero .sous{grid-template-columns:1fr;gap:22px}.sv article,.sv article:first-child{border-left:0;padding:22px 0}.sv .ph{aspect-ratio:4/3}}`,
mosaique:`:root{--dispo:min(43vw,480px)}@media(max-width:760px){:root{--dispo:calc(100vw - 92px)}}:root{--r:14px}h1,h2{letter-spacing:-.03em;font-weight:750}.mos{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(140px,17vw,214px);gap:14px}.mos .t{grid-column:span 2;grid-row:span 2;background:var(--fonce);color:var(--surfonce);border-radius:var(--r);padding:clamp(22px,3vw,40px);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start}
.mos h1{font-size:min(clamp(34px,4.6vw,60px),calc(var(--dispo)/var(--mot)/0.64))}.mos p{margin:12px 0 20px;font-size:18px}.mos .a{grid-column:span 2;grid-row:span 2}.mos .b{grid-column:span 1}.mos .c{grid-column:span 2}.sv .g3{gap:14px}.sv article{background:var(--doux);border-radius:var(--r);padding:28px}.sv article:nth-child(2){background:var(--accent);color:var(--suracc)}.ap .ph{aspect-ratio:5/4}h2,.sv article:nth-child(odd) h3{color:var(--fonce)}.ct h2{color:inherit}
@media(max-width:760px){.mos{grid-template-columns:1fr 1fr;grid-auto-rows:150px;gap:10px}.mos .t{grid-row:auto;grid-column:span 2;grid-row:span 2;min-height:310px}}`,
direct:`:root{--dispo:min(50vw - 40px,560px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:6px}h1,h2,h3,nav b{font-weight:800;letter-spacing:-.02em}.haut{background:var(--accent);color:var(--suracc);font-weight:700}.haut .w{display:flex;flex-wrap:wrap;gap:2px 28px;justify-content:space-between;padding-top:9px;padding-bottom:9px;font-size:15px}.hero{background:var(--fonce);color:var(--surfonce)}.hero .duo{grid-template-columns:1.15fr .85fr;align-items:stretch;gap:0}
.hero .txt{padding:clamp(36px,5vw,76px) 40px clamp(40px,5vw,84px) 0}.hero h1{font-size:min(clamp(38px,5.4vw,70px),calc(var(--dispo)/var(--mot)/0.66))}.hero p{font-size:20px;margin:16px 0 28px}.hero .tel{display:block;font-size:clamp(30px,4.2vw,50px);font-weight:800;text-decoration:none;margin-top:24px;color:var(--accclair);letter-spacing:-.02em;line-height:1.1}.hero .ph{border-radius:0;min-height:320px}
.sv article{background:#fff;border-radius:var(--r);overflow:hidden;box-shadow:0 1px 0 rgba(0,0,0,.08),0 8px 24px rgba(0,0,0,.06)}.sv article .ph{border-radius:0;aspect-ratio:16/9}.sv article div.x{padding:20px 22px 24px}.ap .ph{aspect-ratio:4/3}h2,.sv h3{color:var(--fonce)}.ct h2{color:inherit}
@media(max-width:760px){.hero .duo{grid-template-columns:1fr}.hero .txt{padding:36px 0}.hero .ph{margin:0 -24px;height:260px;min-height:0}}`,
cocon:`:root{--dispo:min(100vw - 48px,1112px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:26px}body{font-family:${ROND};background:var(--clair)}.btn{border-radius:99px}.hero .w{text-align:center;padding-top:clamp(22px,3vw,40px)}.hero .ph{width:min(74vw,440px);aspect-ratio:4/5;border-radius:999px 999px 26px 26px;margin:0 auto 34px}.hero h1{font-size:min(clamp(38px,6vw,76px),calc(var(--dispo)/var(--mot)/0.64));color:var(--fonce);font-weight:600}.hero p{font-size:20px;margin:12px 0 26px}
h2{text-align:center;font-weight:600;color:var(--fonce)}.sv{background:var(--doux);border-radius:clamp(28px,5vw,60px);margin:clamp(48px,6vw,80px) 14px 0}.sv article{text-align:center}.sv .ph{aspect-ratio:1;margin-bottom:18px}.sv h3{color:var(--fonce)}.ap h2{text-align:left}.ap .ph{aspect-ratio:1;border-radius:26px 26px 999px 999px}.ct{border-radius:clamp(28px,5vw,60px) clamp(28px,5vw,60px) 0 0}.ct h2{color:inherit}.ct .w{text-align:center}`,
carte:`:root{--dispo:min(100vw - 68px,560px)}@media(max-width:760px){:root{--dispo:calc(100vw - 68px)}}:root{--r:16px}html{background:var(--fonce)}body{background:none}.fond{position:absolute;top:0;left:0;right:0;height:520px}.fond .ph{height:100%;border-radius:0}.fond::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 30%,var(--fonce))}.cv{position:relative;max-width:660px;margin:250px auto 40px;background:var(--clair);border-radius:30px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35);text-align:center}
.cv .w{padding-left:clamp(22px,6vw,52px);padding-right:clamp(22px,6vw,52px)}.cv .sec{padding-top:34px;padding-bottom:34px}.tete{padding-top:46px}.tete h1{font-size:min(clamp(36px,7vw,58px),calc(var(--dispo)/var(--mot)/0.62));letter-spacing:-.03em;color:var(--fonce)}.tete p{font-size:20px;margin:10px 0 24px}.gros{display:grid;gap:12px}.gros a{padding:18px 20px;font-size:20px;border-radius:16px}.gros a+a{background:none;color:var(--fonce);box-shadow:inset 0 0 0 2px var(--fonce)}h2{font-size:28px;color:var(--fonce);margin-bottom:18px}.ct h2{color:inherit}
.lig{display:grid;grid-template-columns:92px 1fr auto;gap:16px;align-items:center;text-align:left;padding:14px 0;border-top:1px solid var(--trait)}.lig .ph{aspect-ratio:1}.lig h3{font-size:20px;margin:0}.lig p{font-size:16px;line-height:1.4}.ap .duo,.ct .g3{grid-template-columns:1fr;gap:22px}.ap .ph{aspect-ratio:16/10}.gal{grid-template-columns:repeat(3,1fr);gap:8px}
@media(max-width:700px){.cv{margin:220px 12px 20px}.lig{grid-template-columns:76px 1fr}.lig .prix{grid-column:2}}`,
diagonale:`:root{--dispo:min(51vw - 30px,560px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:0}h1,h2,nav b{font-weight:850;font-style:italic;letter-spacing:-.03em;text-transform:uppercase}.hero{position:relative;background:var(--fonce);color:var(--surfonce);min-height:640px;display:flex;flex-direction:column}.hero>.ph{position:absolute;top:0;right:0;bottom:0;width:56%;border-radius:0;clip-path:polygon(26% 0,100% 0,100% 100%,0 100%)}.hero nav{position:relative;width:100%}.hero nav a{text-shadow:0 1px 6px rgba(0,0,0,.7);color:#fff}
.hero .bas{position:relative;width:100%;margin:auto;padding-top:40px;padding-bottom:70px}.hero h1{font-size:min(clamp(42px,6vw,82px),calc(var(--dispo)/var(--mot)/0.84));max-width:max(8.5ch,calc(var(--mot)*.86em))}.hero p{font-size:21px;margin:18px 0 28px;max-width:22ch}.btn{transform:skewX(-10deg);font-weight:800}
.sv{background:var(--accent);color:var(--suracc);clip-path:polygon(0 0,100% 60px,100% 100%,0 calc(100% - 60px));margin-top:-2px;padding:50px 0}.sv article{transform:none}.sv .ph{aspect-ratio:4/3;clip-path:polygon(0 0,100% 0,100% 86%,0 100%);margin-bottom:10px}.sv h3{font-size:24px;font-weight:800}.ap h2{color:var(--fonce)}.ap .ph{aspect-ratio:4/3;clip-path:polygon(12% 0,100% 0,88% 100%,0 100%)}.ct{clip-path:polygon(0 60px,100% 0,100% 100%,0 100%);padding-top:40px}
@media(max-width:760px){.hero{min-height:0}.hero>.ph{position:relative;width:100%;height:300px;clip-path:polygon(0 0,100% 0,100% 82%,0 100%);order:2}.hero .bas{padding-top:22px;padding-bottom:30px}.sv{clip-path:polygon(0 0,100% 30px,100% 100%,0 calc(100% - 30px))}.ct{clip-path:polygon(0 30px,100% 0,100% 100%,0 100%)}}`,
album:`:root{--dispo:min(43.5vw,508px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:2px}body{background:var(--doux) radial-gradient(color-mix(in srgb,var(--fonce) 16%,transparent) 1.2px,transparent 1.3px) 0 0/22px 22px}h1,h2,h3,nav b{font-family:"Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive;font-weight:700;color:var(--fonce)}.ph{border:12px solid #fff;border-bottom-width:46px;box-shadow:0 10px 26px rgba(0,0,0,.2);background:#fff}
.hero{display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(24px,5vw,70px);align-items:center;padding-top:26px;padding-bottom:50px}.hero h1{font-size:min(clamp(38px,5.2vw,68px),calc(var(--dispo)/var(--mot)/0.72));line-height:1.15}.hero p{font-size:20px;margin:14px 0 26px}.pile{position:relative;padding:10px 30px 60px 0}.pile .ph{aspect-ratio:5/5.2;transform:rotate(-3deg)}.pile .ph+.ph{position:absolute;right:0;bottom:0;width:46%;transform:rotate(6deg);border-width:8px;border-bottom-width:28px}
.sv .g3{gap:34px}.sv article{text-align:center}.sv .ph{aspect-ratio:1;margin-bottom:16px}.sv article:nth-child(odd) .ph{transform:rotate(-2.2deg)}.sv article:nth-child(even) .ph{transform:rotate(1.8deg)}.sv h3{font-size:23px}.ap .ph{aspect-ratio:6/5;transform:rotate(2deg)}.gal{gap:20px}.gal .ph:nth-child(2){transform:rotate(-2deg)}.gal .ph{border-width:8px;border-bottom-width:30px;aspect-ratio:1}.ct h2,.ct h3{color:inherit}.ct h3{font-family:inherit}
@media(max-width:760px){.hero{grid-template-columns:1fr}.pile{order:-1;padding:6px 18px 46px 6px}.gal{gap:8px}.gal .ph{border-width:5px;border-bottom-width:18px}}`,
journal:`:root{--dispo:min(100vw - 48px,1112px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:0}body{font-family:${SERIF};font-size:18px;color:#171512}.une{text-align:center;padding-top:18px}.une .fil{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 24px;border-top:1px solid #171512;border-bottom:1px solid #171512;padding:7px 0;font-size:16px}.une h1{font-size:min(clamp(46px,9.6vw,128px),calc(var(--dispo)/var(--mot)/0.62));font-weight:700;letter-spacing:-.035em;padding:16px 0 20px;line-height:.98}.ph img{filter:grayscale(1) contrast(1.06)}
.gt{display:grid;grid-template-columns:1.9fr 1fr;gap:34px;padding-top:28px;padding-bottom:36px;border-bottom:4px double #171512}.gt .ph{aspect-ratio:3/2}.gt p{font-size:clamp(28px,3.4vw,46px);line-height:1.12;font-weight:700;margin-bottom:22px;text-wrap:balance}.gt div.r{border-left:1px solid #171512;padding-left:34px}.btn{font-family:${GRO};font-size:16px}
h2{font-weight:700;border-bottom:1px solid #171512;padding-bottom:10px}.sv .g3{gap:0}.sv article{padding:0 24px;border-left:1px solid #171512}.sv article:first-child{border-left:0;padding-left:0}.sv .ph{aspect-ratio:3/2;margin-bottom:14px}.sv h3{font-size:26px}.ap{background:var(--doux)}.ap .t::first-letter{float:left;font-size:4.1em;line-height:.8;padding:6px 10px 0 0;font-weight:700;color:var(--fonce)}.ap .ph{aspect-ratio:4/3}.ct h2{border-color:currentColor}
@media(max-width:760px){.gt{grid-template-columns:1fr;gap:20px}.gt div.r{border:0;padding:0}.sv article,.sv article:first-child{border-left:0;border-bottom:1px solid #171512;padding:0 0 22px;margin-bottom:22px}}`,
colonne:`:root{--dispo:266px}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:8px}.page{display:grid;grid-template-columns:330px 1fr}aside{background:var(--fonce);color:var(--surfonce);padding:40px 32px;position:sticky;top:0;height:100vh;max-height:900px;display:flex;flex-direction:column;align-items:flex-start;gap:20px;overflow:auto}aside h1{font-size:min(40px,calc(var(--dispo)/var(--mot)/0.6));letter-spacing:-.025em}aside p{white-space:pre-line}aside .tel{font-size:27px;font-weight:800;text-decoration:none;color:var(--accclair)}aside .l{display:block;padding:5px 0;text-decoration:none;border-bottom:1px solid transparent}aside .fin{margin-top:auto;font-size:15px;opacity:.85}
.hero .ph{height:min(62vh,560px);border-radius:0}.page .w{padding-left:clamp(24px,4vw,60px);padding-right:clamp(24px,4vw,60px)}.page .sec{padding-top:52px;padding-bottom:52px}.sv .g3{grid-template-columns:1fr;gap:30px}.sv article{display:grid;grid-template-columns:240px 1fr;gap:26px;align-items:center}.sv .ph{aspect-ratio:4/3}.sv h3{font-size:25px;color:var(--fonce)}h2{color:var(--fonce)}.ct h2{color:inherit}.ap{background:var(--doux)}.ap .ph{aspect-ratio:1}
@media(max-width:860px){.page{grid-template-columns:1fr}aside{position:static;height:auto;max-height:none;padding:28px 24px 30px;gap:14px}aside .liens{display:none}.hero .ph{height:270px}.sv article{grid-template-columns:112px 1fr;gap:16px}.sv .ph{aspect-ratio:1}}`,
pop:`:root{--dispo:min(43vw - 40px,470px)}@media(max-width:760px){:root{--dispo:calc(100vw - 108px)}}:root{--r:18px}body{background:var(--clair)}h1,h2,h3,nav b{font-family:${ROND};font-weight:900;letter-spacing:-.02em}.ph,.btn,.bloc,.sv article{border:4px solid #14120f;box-shadow:7px 7px 0 #14120f}.btn{border-radius:99px;font-weight:800;font-size:19px;background:#fff;color:#14120f}.hero{background:var(--accent);color:var(--suracc);border-bottom:4px solid #14120f;padding-bottom:64px}.hero .duo{align-items:center;padding-top:20px}
.hero h1{display:inline-block;background:#fff;color:#14120f;border:4px solid #14120f;box-shadow:7px 7px 0 #14120f;border-radius:18px;padding:16px 24px 20px;transform:rotate(-2deg);font-size:min(clamp(36px,5vw,66px),calc(var(--dispo)/var(--mot)/0.68))}.hero p{font-size:23px;font-weight:700;margin:28px 0 26px}.hero .ph{aspect-ratio:1;border-radius:50%}h2{font-size:clamp(32px,4.4vw,54px)}
.sv .g3{gap:30px}.sv article{border-radius:18px;background:#fff;color:#14120f;overflow:hidden}.sv article .ph{border:0;border-bottom:4px solid #14120f;box-shadow:none;border-radius:0;aspect-ratio:3/2}.sv .x{padding:18px 20px 22px}.sv article:nth-child(3n+2){background:var(--accent);color:var(--suracc)}.sv article:nth-child(3n){background:var(--fonce);color:var(--surfonce)}.ap{background:var(--doux);border-top:4px solid #14120f;border-bottom:4px solid #14120f}.ap .ph{aspect-ratio:5/4}.gal{gap:20px}
@media(max-width:760px){.hero .ph{width:min(78vw,320px);margin:0 auto}.hero{padding-bottom:44px}.gal{gap:10px}.gal .ph{border-width:3px;box-shadow:3px 3px 0 #14120f}}`,
neon:`:root{--dispo:min(100vw - 48px,1112px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:14px}body{background:var(--nuit);color:#f3f1ee}h1,h2,nav b{font-family:${ETROIT};text-transform:uppercase;letter-spacing:.03em;font-weight:700}h1,h2{color:#fff;text-shadow:0 0 6px var(--neon),0 0 22px var(--neon),0 0 60px var(--neon)}.hero .w{text-align:center;padding-top:clamp(26px,4vw,52px)}.hero h1{font-size:min(clamp(46px,8.6vw,118px),calc(var(--dispo)/var(--mot)/0.8));line-height:1}.hero p{font-size:21px;margin:18px 0 28px}.btn{background:none;color:var(--neon);border:2px solid var(--neon);box-shadow:0 0 14px color-mix(in srgb,var(--neon) 60%,transparent),inset 0 0 12px color-mix(in srgb,var(--neon) 35%,transparent);border-radius:99px}
.hero .ph{margin-top:44px;aspect-ratio:21/9}.ph{border:2px solid var(--neon);box-shadow:0 0 26px color-mix(in srgb,var(--neon) 45%,transparent)}.sv article{border:1px solid color-mix(in srgb,var(--neon) 55%,transparent);border-radius:14px;padding:14px 14px 22px}.sv .ph{border:0;box-shadow:none;border-radius:8px;aspect-ratio:4/3;margin-bottom:16px}.sv h3,.prix{color:var(--neon)}.ap .ph{aspect-ratio:5/4}.ct,footer{background:none;color:inherit}.ct{border-top:1px solid color-mix(in srgb,var(--neon) 40%,transparent)}footer .w{border-color:color-mix(in srgb,var(--neon) 30%,transparent)}
@media(max-width:760px){.hero .ph{aspect-ratio:4/3;margin-top:32px}}`,
pellicule:`:root{--dispo:min(53vw,637px)}@media(max-width:760px){:root{--dispo:calc(100vw - 48px)}}:root{--r:20px}h1,h2{letter-spacing:-.035em;font-weight:600}.hero{padding-top:clamp(20px,3vw,40px)}.hero .haut2{display:grid;grid-template-columns:1.5fr 1fr;gap:20px 50px;align-items:end;margin-bottom:34px}.hero h1{font-size:min(clamp(44px,7.4vw,104px),calc(var(--dispo)/var(--mot)/0.62));color:var(--fonce);line-height:.98}.hero p{font-size:20px;margin-bottom:18px}.hero .ph{height:min(58vh,540px);border-radius:28px}
.sv{background:var(--fonce);color:var(--surfonce);margin-top:clamp(48px,6vw,80px)}.sv h2{color:inherit}.bande{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x proximity;padding:0 max(24px,calc((100vw - 1112px)/2)) 26px;margin:0 calc(50% - 50vw)}.bande article{flex:0 0 min(76vw,400px);scroll-snap-align:center;position:relative}.bande .ph{aspect-ratio:3/4}.bande .x{position:absolute;left:0;right:0;bottom:0;padding:90px 22px 22px;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.84));border-radius:0 0 20px 20px;pointer-events:none}.bande .x>*{pointer-events:auto}.bande h3{font-size:27px}
.ap .ph{aspect-ratio:4/5;max-height:560px;width:100%}.ap h2{color:var(--fonce)}@media(max-width:760px){.hero .haut2{grid-template-columns:1fr}.hero .ph{height:300px}}`
};

// Cadrage d'une photo dans son emplacement : d.cad[k] = [x %, y %, zoom]. La photo remplit toujours l'emplacement sans
// être déformée ; zoom 0 = photo entière, avec des marges. Le point choisi reste visible quel que soit l'écran.
function cadrage(d, k) {
  const c = d.cad?.[k]; if (!c) return "";
  return c[2] === 0 ? "object-fit:contain" : `object-position:${c[0]}% ${c[1]}%` + (c[2] > 1 ? `;transform:scale(${c[2]});transform-origin:${c[0]}% ${c[1]}%` : "");
}

function rendre(d, src) {
  const p = PALETTES[d.c] || PALETTES.ocean, fonce = d.k1 || p[1], accent = d.k2 || p[2], clair = p[3], surf = surFond(fonce);
  let accclair = accent; for (let i=0; i<9 && contraste(accclair,fonce)<4.5; i++) accclair = melange(accclair, surf, .2);
  const nuit = melange(fonce, "#000000", .74); let neon = accent; for (let i=0; i<9 && contraste(neon,nuit)<6; i++) neon = melange(neon, "#ffffff", .2);
  const vars = `:root{--fonce:${fonce};--accent:${accent};--clair:${clair};--encre:${melange(fonce,"#101010",.6)};--surfonce:${surf};--suracc:${surFond(accent)};--accclair:${accclair};--mot:${Math.max(6,...String(d.nom||"").split(/[\s-]+/).map(x=>x.length))};--nuit:${nuit};--neon:${neon};--doux:${melange(clair,accent,.13)};--trait:${melange(clair,fonce,.25)}}`;
  const ph = (k, cls="") => `<div class="ph ${cls}" data-p="${k}"><img src="${e(src(k))}" alt="${e(d.nom)}"${cadrage(d,k) && ` style="${cadrage(d,k)}"`}></div>`;
  const T = (tag, k, v, cls="") => `<${tag}${cls?` class="${cls}"`:""} data-k="${k}">${e(v)}</${tag}>`;
  const tel = (d.tel||"").replace(/[^\d+]/g,""), lienTel = tel ? "tel:"+tel : "#contact";
  const btn = `<a class="btn" href="${lienTel}" data-k="b">${e(d.b)}</a>`;
  const nav = `<nav class="w"><b data-k="nom">${e(d.nom)}</b><a class="l" href="#services">Services</a><a class="l" href="#apropos">À propos</a><a class="l" href="#contact">Contact</a></nav>`;
  const S = d.s.filter(x => (x[0]||"").trim()), prix = (x,i) => x[2] ? `<span class="prix" data-k="s${i}p">${e(x[2])}</span>` : "";
  const carte = (x,i) => `<article>${ph("s"+i)}<div class="x"><h3 data-k="s${i}t">${e(x[0])}</h3><p data-k="s${i}x">${e(x[1])}</p>${prix(x,i)}</div></article>`;
  const lieu = [d.metier, d.ville].filter(Boolean).join(", ");
  const h1 = T("h1","nom",d.nom), sl = T("p","sl",d.sl), t = CSS[d.t] ? d.t : "plein";
  const titre = {ardoise:"La carte",affiche:"Au programme",direct:"Nos prestations"}[t] || "Nos services";
  let hero, sv;
  if (t==="plein") hero = `<header class="hero">${ph("h")}${nav}<div class="w bas">${h1}${sl}${btn}</div></header>`;
  if (t==="duo") hero = `${nav}<header class="hero"><div class="txt">${h1}${sl}${btn}</div>${ph("h")}</header>`;
  if (t==="ardoise") hero = `<header class="hero"><div class="w">${h1}${sl}${btn}</div>${ph("h")}</header>`;
  if (t==="affiche") hero = `<header class="hero"><div class="w">${h1}<div class="bas">${sl}${btn}</div></div><div class="img"><div class="w">${ph("h")}</div></div></header>`;
  if (t==="revue") hero = `${nav}<header class="hero w">${h1}<div class="sous">${ph("h")}<div>${sl}${btn}</div></div></header>`;
  if (t==="mosaique") hero = `${nav}<header class="w mos"><div class="t">${h1}${sl}${btn}</div>${ph("h","a")}${ph("s0","b")}${ph("s1","b")}${ph("s2","c")}</header>`;
  if (t==="direct") hero = `<div class="haut"><div class="w"><span>${e(lieu)}</span><span data-k="hor">${e((d.hor||"").split("\n")[0])}</span></div></div><header class="hero">${nav}<div class="w duo"><div class="txt">${h1}${sl}${btn}${d.tel?`<a class="tel" href="${lienTel}" data-k="tel">${e(d.tel)}</a>`:""}</div>${ph("h")}</div></header>`;
  if (t==="cocon") hero = `${nav}<header class="hero"><div class="w">${ph("h")}${h1}${sl}${btn}</div></header>`;
  const itin = `https://www.google.com/maps/search/?api=1&amp;query=${e(encodeURIComponent([d.nom,d.adresse,d.ville].join(" ")))}`;
  const rang = (x,i) => `<div class="lig">${ph("s"+i)}<div><h3 data-k="s${i}t">${e(x[0])}</h3><p data-k="s${i}x">${e(x[1])}</p></div>${prix(x,i)}</div>`, appel = d.tel ? `<a class="tel" href="${lienTel}" data-k="tel">${e(d.tel)}</a>` : "";
  if (t==="carte") hero = `<div class="fond">${ph("h")}</div><header class="tete w">${h1}${sl}<div class="gros">${btn}${d.ville||d.adresse?`<a class="btn" href="${itin}">Itinéraire</a>`:""}</div></header>`;
  if (t==="diagonale") hero = `<header class="hero">${ph("h")}${nav}<div class="w bas">${h1}${sl}${btn}</div></header>`;
  if (t==="album") hero = `${nav}<header class="w hero"><div>${h1}${sl}${btn}</div><div class="pile">${ph("h")}${ph("a")}</div></header>`;
  if (t==="journal") hero = `<header class="w une"><div class="fil"><span>${e(d.ville)}</span><span data-k="metier">${e(d.metier)}</span>${d.tel?`<span data-k="tel">${e(d.tel)}</span>`:""}</div>${h1}</header><div class="w gt" style="border-top:1px solid #171512">${ph("h")}<div class="r">${sl}${btn}</div></div>`;
  if (t==="colonne") hero = `<aside>${h1}${sl}${appel}${btn}<div class="liens"><a class="l" href="#services">Services</a><a class="l" href="#apropos">À propos</a><a class="l" href="#contact">Contact</a></div>${d.hor?`<p class="fin" data-k="hor">${e(d.hor)}</p>`:""}</aside>`;
  if (t==="pop") hero = `<header class="hero">${nav}<div class="w duo"><div>${h1}${sl}${btn}</div>${ph("h")}</div></header>`;
  if (t==="neon") hero = `${nav}<header class="hero"><div class="w">${h1}${sl}${btn}${ph("h")}</div></header>`;
  if (t==="pellicule") hero = `${nav}<header class="hero w"><div class="haut2">${h1}<div>${sl}${btn}</div></div>${ph("h")}</header>`;
  if (t==="carte") sv = S.map(rang).join("");
  else if (t==="pellicule") sv = `<div class="bande">${S.map(carte).join("")}</div>`;
  else if (t==="duo") sv = S.map((x,i)=>`<div class="duo">${ph("s"+i)}<div><h3 data-k="s${i}t">${e(x[0])}</h3><p data-k="s${i}x">${e(x[1])}</p>${prix(x,i)}</div></div>`).join("");
  else if (t==="ardoise") sv = `<div class="liste">${S.map((x,i)=>`<div><h3><span data-k="s${i}t">${e(x[0])}</span>${prix(x,i)}</h3><p data-k="s${i}x">${e(x[1])}</p></div>`).join("")}</div><div class="gal">${ph("s0")}${ph("s1")}${ph("s2")}</div>`;
  else if (t==="affiche") sv = S.map(rang).join("");
  else if (t==="mosaique") sv = `<div class="g3">${S.map((x,i)=>`<article><h3 data-k="s${i}t">${e(x[0])}</h3><p data-k="s${i}x">${e(x[1])}</p>${prix(x,i)}</article>`).join("")}</div>`;
  else sv = `<div class="g3">${S.map(carte).join("")}</div>`;
  const services = S.length ? `<section id="services" class="sv"><div class="w sec"><h2>${titre}</h2>${sv}</div></section>` : `<span id="services"></span>`;
  const apropos = d.ap ? `<section id="apropos" class="ap"><div class="w sec duo"><div><h2>À propos</h2>${T("p","ap",d.ap,"t")}</div>${ph("a")}</div></section>` : `<span id="apropos"></span>`;
  const gal = d.gal ? `<section><div class="w sec"${["ardoise","duo","revue","journal","colonne","pop"].includes(t)?"":' style="padding-top:0"'}><div class="gal">${ph("g0")}${ph("g1")}${ph("g2")}</div></div></section>` : "";
  const adr = [d.adresse, d.ville].filter(Boolean).join("\n"), url = u => /^https:\/\/[^\s"'<>]+$/.test(u||"") ? u : "";
  const res = [["Instagram",url(d.ig)],["Facebook",url(d.fb)]].filter(x=>x[1]).map(x=>`<a href="${e(x[1])}">${x[0]}</a>`).join(" · ");
  const contact = `<section id="contact" class="ct"><div class="w sec"><h2>Nous trouver</h2><div class="g3">
<div><h3>Adresse</h3>${T("p","adresse",adr)}${adr?`<p><a href="${itin}">Itinéraire</a></p>`:""}</div>
<div><h3>Horaires</h3>${T("p","hor",d.hor)}</div>
<div><h3>Contact</h3>${d.tel?`<p><a href="${lienTel}" data-k="tel">${e(d.tel)}</a></p>`:""}${d.mail?`<p><a href="mailto:${e(d.mail)}" data-k="mail">${e(d.mail)}</a></p>`:""}${res?`<p>${res}</p>`:""}</div></div>${btn}</div></section>`;
  const pied = `<footer><div class="w">© ${e(d.nom)}${lieu?" · "+e(lieu):""}</div></footer>`;
  const suite = services + apropos + gal + contact + pied;
  // La photo de fond de la carte reste hors de la carte ; la colonne et le contenu sont côte à côte.
  const corps = t==="carte" ? hero.replace('<header class="tete w">','<main class="cv"><header class="tete w">') + suite + "</main>"
    : t==="colonne" ? `<div class="page">${hero}<main><div class="hero">${ph("h")}</div>${suite}</main></div>` : hero + suite;
  return {css: vars + BASE + CSS[t], corps};
}

// ---------- contenu d'une maquette (partagé avec scripts/site-maquette.mjs de HQ, qui construit le site commandé) ----------
const CHAMPS = ["nom","metier","adresse","ville","tel","mail","hor","ig","fb","sl","b","ap"];
const HORAIRES = "Mardi à vendredi : 9 h à 18 h\nSamedi : 9 h à 17 h\nDimanche et lundi : fermé";
function depart(m, t) {
  const M = METIERS[m];
  return {m, t: t || M.tpl[0], c: M.pal, k1:"", k2:"", nom:M.nom, metier:M.l, adresse:"12 rue de la Place", ville:"Votre ville", tel:"01 99 00 12 34", mail:"", hor:HORAIRES,
    ig:"", fb:"", sl:M.sl, b:M.b, ap:M.ap, s:M.s.map(x=>[x[0],x[1],""]), ph:{}, cad:{}, gal:false};
}
function photoDefaut(d, k) {
  const n = METIERS[d.m].n, i = {h:1,s0:2,s1:3,s2:4,a:5,g0:6,g1:7,g2:8,s3:6,s4:7,s5:8}[k] || 1;
  return `${d.m}-${(i-1)%n+1}`;
}
const PHOTO = /^([a-z]+)-(\d+)$/;
const existe = p => { const r = PHOTO.exec(p||""); return !!r && Object.hasOwn(METIERS,r[1]) && +r[2]>=1 && +r[2]<=METIERS[r[1]].n; };
const photoDe = (d, k) => existe(d.ph[k]) ? d.ph[k] : photoDefaut(d, k);
function decoder(h) {
  try { const s = atob(h.replace(/-/g,"+").replace(/_/g,"/")); return verifier(JSON.parse(new TextDecoder().decode(Uint8Array.from(s, c => c.charCodeAt(0))))); } catch { return null; }
}
function verifier(o) {
  if (!o || typeof o !== "object") return null;
  const m = Object.hasOwn(METIERS, o.m) ? o.m : "autre", r = depart(m, Object.hasOwn(STYLES, o.t) ? o.t : undefined);
  for (const k of CHAMPS) if (typeof o[k] === "string") r[k] = o[k].slice(0, 600);
  if (Object.hasOwn(PALETTES, o.c)) r.c = o.c;
  for (const k of ["k1","k2"]) if (/^#[0-9a-f]{6}$/i.test(o[k]||"")) r[k] = o[k];
  if (Array.isArray(o.s)) r.s = o.s.filter(Array.isArray).slice(0,6).map(x => [0,1,2].map(i => String(x[i] ?? "").slice(0,200)));
  if (o.ph && typeof o.ph === "object") for (const [k,v] of Object.entries(o.ph)) if (/^(h|a|s[0-5]|g[0-2])$/.test(k) && existe(v)) r.ph[k] = v;
  if (o.cad && typeof o.cad === "object") for (const [k,v] of Object.entries(o.cad)) if (/^(h|a|s[0-5]|g[0-2])$/.test(k) && Array.isArray(v) && v.length === 3 && v.every(Number.isFinite))
    r.cad[k] = [Math.min(100,Math.max(0,v[0])), Math.min(100,Math.max(0,v[1])), v[2] === 0 ? 0 : Math.min(4,Math.max(1,v[2]))];
  r.gal = o.gal === true; return r;
}
