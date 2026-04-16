const heroPatternStyle = {
  backgroundImage:
    'url(https://lh3.googleusercontent.com/aida-public/AB6AXuCd9gnXtATVjABcs2syeeiKqEJiKN_KZq8gX06zdLAEm1tOPheQ7tQx2AGDfoA-Othbw4xeJRnuKyVFTXreOPzzZuJ9gRDMLQsRh4_Txc7YEC45mWLRgm3zHY5PjWe3gCLxv-nIDD3oFJPwNVkdPzaC9BRorCzuNrUdpClakdB4Qn2DKiemoZvC7jFunVkOxmm5wamAxraAmEkHD0QhAHghg6KheAgHYO779HC7-aDXmX4xwTSGfK0DC-7OO1t76ppixArwUfR1zuGJ)',
} as const

export function LoginHeroPanel() {
  return (
    <div className="relative hidden h-full overflow-hidden bg-primary lg:flex lg:w-2/3">
      <div className="absolute inset-0 z-10 bg-gradient-to-br from-primary via-primary/90 to-violet-800" />
      <div className="absolute inset-0 z-0 opacity-5" style={heroPatternStyle} />
      <div className="absolute inset-0 z-0 mix-blend-overlay opacity-30">
        <img
          alt="Architectural drawing"
          className="h-full w-full object-cover"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSK2GpuxtfQXekVILfNcg7-IzdaeTCQkrjedUvKsGElsLoB0nieBpLF5EXsEVR88nFFYO8rJASruhWM6_bPK585PmxKUOBlafpzFVLlka6_t3XeYJqHAwoMrUftLWkhZeIr62iRDbbg6BxwU_iaKkz87Z-lz9cL28yTD8MrqBdzW-awDAfjKnG3LhznDzdMmUe6MgeO-_JJGjZD_j8ceR_ZVuw5FtU1tFaoWp_CMrQiD_L8wk5cBBS1PQGm3zrlwVZiOLgYLdQ32GQ"
        />
      </div>

      <div className="relative z-20 flex h-full w-full flex-col justify-between p-16">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow-2xl">
            <span className="material-symbols-outlined text-3xl text-primary" style={{ fontVariationSettings: '"FILL" 1' }}>
              architecture
            </span>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter text-white">ARK Admin</h1>
            <p className="text-[11px] uppercase tracking-[0.3em] text-violet-200/60">Architectural Curator</p>
          </div>
        </div>

        <div className="max-w-xl">
          <span className="mb-4 block text-xs font-bold uppercase tracking-[0.4em] text-violet-300">Central Repository</span>
          <h2 className="mb-8 text-6xl font-extrabold leading-tight tracking-tighter text-white">Elevating Architectural Knowledge.</h2>
          <div className="flex items-center gap-12">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">1,284</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-violet-300/70">Thesis Projects</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">452</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-violet-300/70">Resources</span>
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-white">14</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-violet-300/70">Departments</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300/50">
          <span>© 2024 ARK Architectural Platforms</span>
          <span className="h-1 w-1 rounded-full bg-violet-400/30" />
          <span>System v4.2.0</span>
        </div>
      </div>
    </div>
  )
}