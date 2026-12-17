export default function AboutPage() {
  return (
    <main className="min-h-screen w-full px-6 md:px-12 lg:px-20 text-[#f4f4f5]">
      
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-12 pt-24 pb-16 md:flex-row md:items-center md:gap-16">
        {/* Levý sloupec: Text o brandu */}
        <div className="flex-1 space-y-6">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF4D00]">
            01 // Brand
          </span>
          <h1 className="text-5xl font-bold tracking-tight md:text-6xl">
            T-BOB
          </h1>
          <div className="space-y-4 text-base leading-relaxed text-zinc-400">
            <p>
              T-BOB is a one-person brand behind my new YouTube channel, personal projects, and a future shop. The name stands for The Beginner of Blender — because I'm still learning, definitely not some pro making giant Hollywood stuff. If you need a small 3D project done for free, feel free to hit me up via email!
            </p>
          </div>
        </div>

        {/* Pravý sloupec: Screenshot T-BOBa */}
        <div className="flex-1">
          <div className="relative aspect-square w-full overflow-hidden rounded-sm border border-zinc-800 bg-[#1A1A1E]">
            {/* Až budeš mít screenshot, ulož ho do složky public/ jako t-bob.png
                a smaž ty dva řádky komentáře kolem <img> níže: */}

             <img
              src="/t-bob.png"
              alt="T-BOB 3D model"
              className="h-full w-full object-cover"
            /> 

            {/* Zatím je tu jen prázdné místo (tento div pak smaž): */}
            <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-widest text-zinc-600">
              Screenshot: public/t-bob.png
            </div>
          </div>
        </div>
      </section>

      {/* 2. SPODNÍ SEKCE: About Me */}
      <section className="mx-auto max-w-3xl border-t border-zinc-800/80 py-28 md:py-36">
        <div className="space-y-6">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF4D00]">
            02 // Creator
          </span>
          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
            About Me
          </h2>
          <div className="space-y-4 text-base leading-relaxed text-zinc-400">
            <p>
              I’m just a 15-year-old who kept seeing awesome Blender projects on Instagram and YouTube—huge scenes, cool old-school RPG styles, and all that—and one day thought, “Hey, I want to make stuff like that too.” So I jumped into a bunch of YouTube tutorials, ended up making a few actually pretty cool models, and wondered: what if I could sell these one day? That’s how this website and my YouTube channel were born. If you want to support a small creator, hit subscribe on my channel—or if you need a small free 3D model, I’m right here and always eager to learn!
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}