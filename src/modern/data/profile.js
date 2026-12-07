export const PROFILE = {
  name: 'Azmil Mohammed',
  role: 'Software Engineering Student',
  tagline: 'Building full-stack systems & ML-driven applications.',
  location: 'Kochi, India',
  avatar: '/modern/icon.svg', // TODO: Replace with personal avatar image when ready
  banner: '/modern/banner.jpg', // TODO: Replace or update /public/modern/banner.jpg as desired
  musicUrl: '/audio/vice-city.mp3', // TODO: Place your background track at public/audio/vice-city.mp3
  email: 'azmilmohammed369@email.com',
  github: {
    label: 'github.com/azmil666',
    handle: 'azmil666',
    url: 'https://github.com/azmil666',
  },
  linkedin: {
    label: 'linkedin.com/in/azmil-mohammed',
    handle: 'in/azmil-mohammed',
    url: 'https://linkedin.com/in/azmil-mohammed',
  },
  // TODO: Add your resume URL (e.g. '/resume.pdf' or external link)
  resumeUrl: '',
  projects: [
    {
      name: 'Loomi',
      category: 'ML & Image Platform',
      desc: 'Loomi is an image processing platform offering tools for background removal, image upscaling, and many more',
      tech: 'React · Node.js · Express · Sharp · FastAPI · ML',
      github: 'https://github.com/azmil666/Loomi',
      live: 'https://loomi-blush.vercel.app',
      preview: '/previews/loomi.webp',
    },
    {
      name: 'CoinStorm',
      category: 'Analytics Dashboard',
      desc: 'Crypto tracking and analytics dashboard with real-time market insights.',
      tech: 'Next.js · TypeScript · CoinGecko API · Charts',
      github: 'https://github.com/azmil666/coinstorm',
      live: 'https://coinstorm.vercel.app',
      preview: '/previews/coinstorm.webp',
    },
    {
      name: 'Resource Hub',
      category: 'Open Source Directory',
      desc: 'Curated open-source developer directory featuring 250+ tools, AI agent skills, UI libraries, and learning resources with fast search.',
      tech: 'VitePress · Markdown · Vue · JavaScript · Open-source',
      github: 'https://github.com/azmil666/resource-hub',
      live: 'https://resource-hub-phi-teal.vercel.app',
      preview: '/previews/resource-hub.webp',
    },
    {
      name: 'LeaveFlow',
      category: 'Full-Stack App',
      desc: 'Role-based leave management app with employee submissions and manager approvals with Supabase authentication.',
      tech: 'Flutter · Dart · Supabase · PostgreSQL',
      github: 'https://github.com/azmil666/leave_application',
      live: 'https://leaveapplication-chi.vercel.app',
      preview: '/previews/leaveflow.webp',
    },
  ],
  links: [
    {
      label: '3D Portfolio',
      value: 'website',
      href: '/western.html',
      external: false,
    },
    {
      label: 'Repositories',
      value: 'azmil666',
      href: 'https://github.com/azmil666?tab=repositories',
      external: true,
    },
  ],
}
