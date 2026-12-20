import { getMessages, type Locale } from "@/lib/i18n";
import { getSidebar } from "@/lib/queries";
import { MiniCard } from "./ArticleCard";

/** Right-hand column on the home page: featured articles (R8, R15). Other pages don't show it, as the editors asked. */
export async function Sidebar({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const items = await getSidebar(locale);
  if (items.length === 0) return null;
  return (
    <aside aria-label={m.list.featured} className="lg:pt-1">
      <h2 className="inline-block border-b-4 border-accent pb-3 text-xl font-bold uppercase tracking-[0.12em]">{m.list.featured}</h2>
      <div className="mt-2">
        {items.map((a) => (
          <MiniCard key={a.id} article={a} locale={locale} />
        ))}
      </div>
    </aside>
  );
}
