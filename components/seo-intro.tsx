/* A short paragraph under a department's grid: who we are and how buying
   works, in the words people search with. Below the products, so it never
   pushes them down. */
export default function SeoIntro({ heading, text }: { heading: string; text: string }) {
  return (
    <section className="border-t border-hair">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <h2 className="data text-ink-dim">{heading}</h2>
        <p className="prose-body mt-4 max-w-3xl text-ink-muted text-pretty">{text}</p>
      </div>
    </section>
  );
}
