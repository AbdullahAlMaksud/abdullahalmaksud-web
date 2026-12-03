import Image from "next/image";

/** Shown by the root provider only while it restores the browser session preferences. */
export function FullScreenLoader() {
  return (
    <div
      data-session-loader
      role="status"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[200] grid place-items-center bg-[#F7F7F5]"
    >
      <Image
        src="/images/brand/face-loader.svg"
        alt=""
        width={150}
        height={171}
        preload
        unoptimized
        className="w-32 motion-safe:animate-pulse sm:w-40"
      />
    </div>
  );
}
