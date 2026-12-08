/** Shown beside the phone frame on desktop only. */
export function DesktopAside() {
  return (
    <aside className="hidden max-w-[440px] text-cream lg:block">
      <p className="mb-5 inline-block -rotate-2 rounded-full bg-lime px-4 py-1.5 text-sm font-bold text-leaf">
        Prototype · RockED PM assignment
      </p>
      <h1 className="display text-[112px] text-lime">
        Bite
        <br />
        <span className="text-chilli">Club</span>
      </h1>
      <p className="mt-6 text-xl leading-snug text-cream/90">
        Street food is the best food in Bengaluru, and almost none of it is rated anywhere. Bite Club is a community-built map of
        stalls: <b className="text-lime">what&apos;s open right now, what&apos;s clean, and which pani puri is actually the best.</b>
      </p>
      <p className="mt-6 text-base text-cream/70">
        Built mobile-first as an installable web app. It works best on your phone: open this link there and tap{" "}
        <i>Add to Home Screen</i>.
      </p>
      <p className="mt-8 text-sm text-cream/50">By Neeraj P · All stalls, people and ratings are synthetic.</p>
    </aside>
  );
}
