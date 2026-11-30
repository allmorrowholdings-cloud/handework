import Link from "next/link";

const products = [
  "aWork", "aBook", "aGreen", "aSecure",
  "aGames", "aBeauty", "aCommerce", "aStyle",
  "aLearn", "aRed", "aAwards", "aTravels",
  "aMax", "aGrow", "aHealth"
];

const discover = [
  ["All products", "products/"],
  ["About", "about/"],
  ["Install apps", "apps/"],
  ["Contact", "contact/"]
];

type FooterGroup = {
  title: string;
  links: [string, string][];
};

export function AllmorrowFooter({
  groups = []
}: {
  groups?: FooterGroup[];
}) {
  return (
    <footer className="am-universal-footer">
      <div className="am-universal-footer-inner">

        <section aria-label="Allmorrow products">
          <h2>Our products</h2>
          <nav className="am-universal-products"
            aria-label="Product directory">
            {products.map(name => (
              <a key={name}
                href={`https://www.allmorrow.com/${name}${["aWork","aRed"].includes(name) ? "" : "/"}`}>
                {name}
              </a>
            ))}
          </nav>
        </section>

        {groups.length > 0 && (
          <div className="am-universal-groups">
            {groups.map(group => (
              <section key={group.title}>
                <h2>{group.title}</h2>
                <nav aria-label={group.title}>
                  {group.links.map(([label, href]) => (
                    <Link key={href} href={href}>
                      {label}
                    </Link>
                  ))}
                </nav>
              </section>
            ))}
          </div>
        )}

        <section className="am-universal-discover">
          <h2>Discover</h2>
          <nav aria-label="Discover Allmorrow">
            {discover.map(([label, path]) => (
              <a key={path}
                href={`https://www.allmorrow.com/${path}`}>
                {label}
              </a>
            ))}
          </nav>
        </section>

        <div className="am-universal-signature">
          <a href="https://www.allmorrow.com/"
            aria-label="Allmorrow home">
            <img
              src="https://www.allmorrow.com/logo.png"
              alt="Allmorrow"
              width={40}
              height={40}
              loading="lazy"
            />
          </a>
          <small>
            © {new Date().getFullYear()} Allmorrow Holdings Ltd.
          </small>
        </div>

      </div>
    </footer>
  );
}
