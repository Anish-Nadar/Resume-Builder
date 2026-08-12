import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  FileText,
  Palette,
  Flame,
  Github,
  Network,
  Briefcase,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/ui/Footer'
import Seo from '../components/Seo'

const PRODUCTS = [
  {
    slug: 'resume-builder',
    name: 'Resume Builder',
    tagline: 'Build ATS-optimized resumes that get interviews.',
    icon: FileText,
    bgLight: 'bg-blue-50 dark:bg-blue-950/30',
  },
  {
    slug: 'portfolio-builder',
    name: 'Portfolio Builder',
    tagline: 'Deploy a stunning developer portfolio in seconds.',
    icon: Palette,
    bgLight: 'bg-purple-50 dark:bg-purple-950/30',
  },
  {
    slug: 'resume-roast',
    name: 'Resume Roast',
    tagline: 'Get brutally honest AI feedback on your resume.',
    icon: Flame,
    bgLight: 'bg-orange-50 dark:bg-orange-950/30',
  },
  {
    slug: 'github-portfolio',
    name: 'GitHub Portfolio',
    tagline: 'Turn your GitHub into a living portfolio site.',
    icon: Github,
    bgLight: 'bg-gray-50 dark:bg-gray-900/30',
  },
  {
    slug: 'project-visualizer',
    name: 'Project Visualizer',
    tagline: 'Understand any codebase through AI architecture maps.',
    icon: Network,
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
  },
  {
    slug: 'job-finder',
    name: 'Job Finder',
    tagline: 'Find jobs that actually match your skills with AI.',
    icon: Briefcase,
    bgLight: 'bg-indigo-50 dark:bg-indigo-950/30',
  },
]

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
}

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <Seo
        title="CareerPilot — AI-Powered Career Tools"
        description="Build resumes, portfolios, practice interviews, and more. Your unfair advantage in the job market."
        keywords="career, jobs, resume builder, AI interview, developer portfolio, github portfolio"
        canonical="https://careerpilot.app"
      />
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-36 pb-20 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-muted/50 text-xs font-semibold text-muted-foreground mb-6">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Your AI-powered career co-pilot
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1]">
              Your unfair advantage
              <br />
              <span className="bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
                in the job market
              </span>
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              AI-powered tools to build resumes, create portfolios, practice interviews, and land your dream job.
            </p>

            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                to="/register"
                className="px-8 py-3.5 bg-foreground text-background rounded-xl text-sm font-black tracking-tight hover:opacity-90 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
              >
                Get Started Free
              </Link>
              <Link
                to="/login"
                className="px-8 py-3.5 border border-border rounded-xl text-sm font-bold hover:bg-muted transition-all duration-200"
              >
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Products Grid — 6 Core Features */}
      <section className="pb-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-100px' }}
            className="text-center mb-14"
          >
            <motion.h2 variants={item} className="text-3xl sm:text-4xl font-black tracking-tight">
              Everything you need to <span className="text-primary">level up</span>
            </motion.h2>
            <motion.p variants={item} className="mt-3 text-muted-foreground text-lg max-w-xl mx-auto">
              Six powerful tools to accelerate your career journey.
            </motion.p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-100px' }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {PRODUCTS.map((product) => {
              const Icon = product.icon
              return (
                <motion.div key={product.slug} variants={item}>
                  <Link
                    to={`/${product.slug}`}
                    className="group block relative p-6 rounded-2xl border border-border bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1"
                  >
                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-xl ${product.bgLight} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="w-6 h-6 text-foreground" />
                    </div>

                    {/* Text */}
                    <h3 className="text-lg font-bold mb-1.5">{product.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{product.tagline}</p>

                    {/* Arrow */}
                    <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      Open <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}