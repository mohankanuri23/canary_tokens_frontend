import React from "react";

export default function HeroHeader({
  title,
  subtitle,
  ctaText,
  ctaHref
}: {
  title: string;
  subtitle: string;
  ctaText?: string | null;
  ctaHref?: string;
}) {
  return (
    <section className="hero">
      <div className="container">
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h1 className="hero__title">{title}</h1>
            <p className="hero__subtitle">{subtitle}</p>
          </div>
          <div className="hero__actions" style={{ marginTop: "-52px" }}>
            {ctaText ? (
              <a className="btn btn--green" href={ctaHref ?? "/create-token"}>
                <span style={{ fontWeight: 900, fontSize: 18, lineHeight: 0 }}>+</span>
                <span>{ctaText}</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

