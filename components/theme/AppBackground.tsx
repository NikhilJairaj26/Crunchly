export default function AppBackground() {
  return (
    <>
      {/* Base */}
      <div
        className="
          fixed
          inset-0
          -z-50
          bg-kitchen-bg
        "
      />

      {/* Morning Sun */}
      <div
        className="
          fixed
          -top-[28rem]
          left-1/2
          -translate-x-1/2

          h-[90rem]
          w-[90rem]

          rounded-full

          bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(248,242,232,0.85)_32%,transparent_75%)]

          -z-40
        "
      />

      {/* Left Ambient */}
      <div
        className="
          fixed
          top-40
          -left-80

          h-[60rem]
          w-[60rem]

          rounded-full

          bg-[radial-gradient(circle,rgba(232,214,188,0.34)_0%,transparent_72%)]

          blur-3xl

          -z-40
        "
      />

      {/* Right Ambient */}
      <div
        className="
          fixed
          bottom-0
          -right-80

          h-[60rem]
          w-[60rem]

          rounded-full

          bg-[radial-gradient(circle,rgba(212,224,202,0.18)_0%,transparent_70%)]

          blur-3xl

          -z-40
        "
      />

        {/* Fine Grain */}
        <div
        className="
            fixed
            inset-0
            -z-30

            opacity-[0.015]

            [background-image:radial-gradient(#6d6257_0.7px,transparent_0.7px)]

            [background-size:24px_24px]
        "
        />


      {/* Vignette */}
      <div
        className="
          fixed
          inset-0

          pointer-events-none

          -z-10

          bg-[radial-gradient(circle_at_center,transparent_62%,rgba(45,35,24,0.05))]
        "
      />
    </>
  );
}