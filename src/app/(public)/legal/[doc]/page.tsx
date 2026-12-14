import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLegalDoc, LEGAL_DOCUMENTS, LEGAL_UPDATED } from "@/lib/legal-content";

export function generateStaticParams() {
  return Object.keys(LEGAL_DOCUMENTS).map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[doc]">): Promise<Metadata> {
  const { doc } = await params;
  if (!isLegalDoc(doc)) return { title: "Documento legal" };

  const { title, description } = LEGAL_DOCUMENTS[doc];
  return { title, description, alternates: { canonical: `/legal/${doc}` } };
}

export default async function LegalPage({ params }: PageProps<"/legal/[doc]">) {
  const { doc } = await params;
  if (!isLegalDoc(doc)) notFound();

  const { title, intro, sections } = LEGAL_DOCUMENTS[doc];

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-12 lg:py-20">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{title}</h1>
        <p className="text-sm text-muted">Última actualización: {LEGAL_UPDATED}</p>
        <p className="mt-2 leading-relaxed text-muted">{intro}</p>
      </header>

      <div className="mt-10 flex flex-col gap-8">
        {sections.map((section) => (
          <section key={section.heading} className="flex flex-col gap-3">
            <h2 className="text-xl font-medium tracking-tight">{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
            {section.items ? (
              <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-muted marker:text-foreground/40">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {section.closing?.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
