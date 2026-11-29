import Image from "next/image";

// Fixed values (no Math.random) so server and browser render the same thing.
const LINES = [
  { top: "14%", width: "38%", dur: "1.2s", delay: "0s" },
  { top: "26%", width: "22%", dur: "0.9s", delay: "0.35s" },
  { top: "37%", width: "46%", dur: "1.4s", delay: "0.7s" },
  { top: "48%", width: "28%", dur: "1s", delay: "0.15s" },
  { top: "58%", width: "34%", dur: "1.25s", delay: "0.95s" },
  { top: "68%", width: "18%", dur: "0.8s", delay: "0.5s" },
];

/**
 * Animated hero visual: the Capitan rider rides in and idles on a moving road,
 * with speed lines and dust. With a real photo it slowly zooms in instead,
 * keeping the speed lines for motion.
 */
export function RideScene({
  photo,
  alt = "",
  priority = false,
  sizes = "(min-width: 1024px) 560px, 100vw",
  riderWidth = "40%",
}: {
  photo?: string;
  alt?: string;
  priority?: boolean;
  sizes?: string;
  riderWidth?: string;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-graphite">
      {photo ? (
        <>
          <Image src={photo} alt={alt} fill priority={priority} sizes={sizes} className="anim-ken-burns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-l from-black/35 via-transparent to-transparent" />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#4a4a4a_0%,#3d3d3d_45%,#2f2f2f_100%)]"
        />
      )}

      <div aria-hidden="true" className="absolute inset-0">
        {LINES.map((l, i) => (
          <span
            key={i}
            className="speed-line"
            style={
              {
                top: l.top,
                width: l.width,
                "--dur": l.dur,
                "--delay": l.delay,
                opacity: photo ? 0.5 : undefined,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {photo && (
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[16%] bg-black/55 backdrop-blur-[2px]">
          <div className="road-lane absolute inset-x-0 bottom-[18%] h-[3px]" />
          <span
            className="rider absolute bottom-[22%] h-[70%] text-white"
            style={{ animation: "ride-across 6s linear infinite" }}
          />
        </div>
      )}

      {!photo && (
        <div aria-hidden="true">
          <div className="absolute inset-x-0 bottom-0 h-[24%] bg-[#232323]">
            <div className="absolute inset-x-0 top-0 h-px bg-white/15" />
            <div className="road-lane absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2" />
          </div>
          <div
            className="anim-ride-in absolute bottom-[13%] left-1/2 -ml-[20%]"
            style={{ width: riderWidth }}
          >
            <div className="anim-idle relative">
              <span className="rider block w-full text-white" />
              <span className="dust bottom-[2%] right-[6%]" style={{ "--delay": "0s" } as React.CSSProperties} />
              <span className="dust bottom-[4%] right-[2%]" style={{ "--delay": "0.3s" } as React.CSSProperties} />
              <span className="dust bottom-[1%] right-[10%]" style={{ "--delay": "0.6s" } as React.CSSProperties} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
