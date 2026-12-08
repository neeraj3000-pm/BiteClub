import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-8 text-center">
      <p className="display text-[80px] text-chilli">404</p>
      <p className="display text-[34px]">This cart moved.</p>
      <p className="mt-2 text-muted">Classic street food behaviour. Let&apos;s find you another one.</p>
      <Link href="/" className="press mt-6 rounded-full bg-chilli px-6 py-3 font-bold text-white">
        Back to Bite Club
      </Link>
    </div>
  );
}
