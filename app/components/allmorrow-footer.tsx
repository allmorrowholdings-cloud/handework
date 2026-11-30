import Link from "next/link";
const products: [string, string][] = [["aWork", "/aWork"], ["aBook", "/aBook/"], ["aGreen", "/aGreen/"], ["aSecure", "/aSecure/"], ["aGames", "/aGames/"], ["aBeauty", "/aBeauty/"], ["aCommerce", "/aCommerce/"], ["aStyle", "/aStyle/"], ["aLearn", "/aLearn/"], ["aRed", "/aRed/"], ["aAwards", "/aAwards/"], ["aTravels", "/aTravels/"], ["aMax", "/aMax/"], ["aGrow", "/aGrow/"], ["aHealth", "/aHealth/"]];
const discover: [string, string][] = [["All products", "/products/"], ["About", "/about/"], ["Install apps", "/apps/"], ["Contact", "/contact/"]];
type FooterGroup = { title: string; links: [string,string][] };
const origin = "https://www.allmorrow.com";
export function AllmorrowFooter({groups = []}: {groups?: FooterGroup[]}) {
  return <footer className="am-universal-footer"><div className="am-universal-footer-inner">
    <div className="am-universal-top">
      <section aria-label="Allmorrow products"><h2>Our products</h2><ul className="am-universal-products">{products.map(([label,path])=><li key={label}><a href={origin+path}>{label}</a></li>)}</ul></section>
      <section aria-label="Discover Allmorrow"><h2>Discover</h2><ul>{discover.map(([label,path])=><li key={path}><a href={origin+path}>{label}</a></li>)}</ul></section>
    </div>
    {groups.length > 0 && <div className="am-universal-groups">{groups.map(group=><section key={group.title} aria-label={group.title}><h2>{group.title}</h2><ul>{group.links.map(([label,path])=><li key={path}><Link href={path}>{label}</Link></li>)}</ul></section>)}</div>}
    <div className="am-universal-signature"><a href={origin+"/"} aria-label="Allmorrow home"><img src={origin+"/logo.png"} width={40} height={40} alt="Allmorrow"/></a><small>© {new Date().getFullYear()} Allmorrow Holdings Ltd.</small><a className="am-universal-back" href="#">Back to top</a></div>
  </div></footer>;
}
