import { useMemo } from "react"

import { cn } from "@/lib/utils"

export const Meteors = ({
  number = 20,
  minDelay = 0.2,
  maxDelay = 1.2,
  minDuration = 2,
  maxDuration = 10,
  angle = 215,
  className
}) => {
  const meteorStyles = useMemo(
    () =>
      Array.from({ length: number }, (_, index) => {
        const position = ((index * 37 + 13) % 100)
        const delayProgress = (index % 7) / 6
        const durationProgress = (index % 9) / 8

        return {
          "--angle": -angle + "deg",
          top: "-5%",
          left: `${position}%`,
          animationDelay: `${minDelay + delayProgress * (maxDelay - minDelay)}s`,
          animationDuration: `${minDuration + durationProgress * (maxDuration - minDuration)}s`,
        }
      }),
    [number, angle, minDelay, maxDelay, minDuration, maxDuration]
  )

  return (
    <>
      {[...meteorStyles].map((style, idx) => (
        // Meteor Head
        <span
          key={idx}
          style={{ ...style }}
          className={cn(
            "animate-meteor pointer-events-none absolute size-0.5 rotate-(--angle) rounded-full bg-zinc-500 shadow-[0_0_0_1px_#ffffff10]",
            className
          )}
        >
          {/* Meteor Tail */}
          <div className="pointer-events-none absolute top-1/2 -z-10 h-px w-12.5 -translate-y-1/2 bg-linear-to-r from-zinc-500 to-transparent" />
        </span>
      ))}
    </>
  )
}
