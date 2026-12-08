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
  resumeUrl: '/resume.pdf',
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
      key: 'western',
      label: '3D Portfolio',
      value: 'launch',
      href: '/western.html',
      external: false,
    },
    {
      key: 'repositories',
      label: 'Repositories',
      value: 'azmil666',
      href: 'https://github.com/azmil666?tab=repositories',
      external: true,
    },
    {
      key: 'leetcode',
      label: 'LeetCode',
      value: 'azmil666',
      href: 'https://leetcode.com/azmil666',
      external: true,
    },
    {
      key: 'hackerrank',
      label: 'HackerRank',
      value: 'azmil666',
      href: 'https://hackerrank.com/azmil666',
      external: true,
    },
  ],
  education: [
    {
      title: 'B.Tech in Computer Science and Engineering',
      institution: 'Government Model Engineering College, Kochi',
      duration: '2024 – 2028',
      location: 'Kochi, Kerala, India',
      kind: 'college',
    },
    {
      title: 'School Education',
      institution: 'Talent Public School, Kochi',
      duration: 'Until 2023',
      location: '',
      kind: 'school',
    },
  ],
  achievements: [
    {
      title: 'Open Source Quest',
      description:
        'Secured 2nd place in Open Source Quest, working on projects across machine learning and web development. Explored practical ways to combine ML concepts with web-based applications through hands-on development.',
      category: 'COMPETITION',
      kind: 'competition',
    },
    {
      title: 'GHCI Hackathon',
      description:
        'Participated in the GHCI Hackathon, developing an offline AI-powered disaster alert system with Flutter support. Focused on making critical disaster information and alerts accessible even without an active internet connection.',
      category: 'HACKATHON',
      kind: 'hackathon',
    },
  ],
  certifications: [
    {
      title: 'Cloud Computing & Kubernetes',
      description: '',
      organisation: 'Google Cloud',
      year: '2025',
      brand: 'gcp',
    },
    {
      title: 'Python Essentials 1',
      description: '',
      organisation: 'Cisco Networking Academy',
      year: '2025',
      brand: 'cisco',
    },
    {
      title: 'Endpoint Security & Introduction to Cybersecurity',
      description: '',
      organisation: 'Cisco Networking Academy',
      year: '2025',
      brand: 'cisco',
    },
  ],
}
