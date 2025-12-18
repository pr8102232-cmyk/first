import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Briefcase, 
  Code, 
  Smartphone, 
  Database, 
  BarChart3, 
  Users, 
  MessageSquare, 
  Megaphone,
  Globe,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  Send,
  Sparkles
} from 'lucide-react';

interface JobListing {
  id: number;
  title: string;
  location: string;
  locationType: string;
  icon: React.ElementType;
  iconColor: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
}

const jobListings: JobListing[] = [
  {
    id: 1,
    title: 'Full Stack Software Developer',
    location: 'India (Chennai, Hyderabad)',
    locationType: 'On-site',
    icon: Code,
    iconColor: 'from-blue-500 to-cyan-500',
    overview: 'We are looking for a Full Stack Software Developer to design, build, and maintain scalable web applications that power the FirstStep platform.',
    responsibilities: [
      'Develop and maintain web applications using modern frontend and backend technologies',
      'Build user-facing features and internal dashboards',
      'Design and integrate RESTful APIs',
      'Work closely with product and design teams',
      'Ensure performance, security, and scalability',
    ],
    requirements: [
      'Strong experience with JavaScript/TypeScript',
      'Experience with React / Next.js and Node.js',
      'Knowledge of databases (PostgreSQL / MySQL / MongoDB)',
      'Familiarity with cloud platforms and Git-based workflows',
      'Strong problem-solving skills',
    ],
  },
  {
    id: 2,
    title: 'iOS Mobile App Developer',
    location: 'India (Remote)',
    locationType: 'Remote',
    icon: Smartphone,
    iconColor: 'from-purple-500 to-pink-500',
    overview: 'We are seeking an iOS Developer to build and maintain the FirstStep mobile application, delivering a seamless user experience for job seekers.',
    responsibilities: [
      'Develop and maintain iOS applications using Swift',
      'Collaborate with backend teams for API integration',
      'Optimize app performance and usability',
      'Publish and maintain apps on the App Store',
    ],
    requirements: [
      'Experience with Swift and iOS SDK',
      'Strong understanding of mobile UI/UX principles',
      'Experience integrating REST APIs',
      'Familiarity with App Store deployment processes',
    ],
  },
  {
    id: 3,
    title: 'Software Developer (API Programming)',
    location: 'India (Chennai, Hyderabad)',
    locationType: 'On-site',
    icon: Database,
    iconColor: 'from-emerald-500 to-teal-500',
    overview: 'This role focuses on building reliable, scalable APIs that support FirstStep\'s applications and integrations.',
    responsibilities: [
      'Design, develop, and maintain REST APIs',
      'Handle authentication, authorization, and data security',
      'Optimize API performance and reliability',
      'Support integrations with third-party platforms',
    ],
    requirements: [
      'Strong experience in backend development',
      'Proficiency in Node.js / Python / Java (any one)',
      'Experience with databases and API documentation',
      'Understanding of system design and scalability',
    ],
  },
  {
    id: 4,
    title: 'BI Developer',
    location: 'India (Chennai, Hyderabad)',
    locationType: 'On-site',
    icon: BarChart3,
    iconColor: 'from-orange-500 to-amber-500',
    overview: 'We are looking for a BI Developer to turn application and business data into meaningful insights for internal teams and leadership.',
    responsibilities: [
      'Design and build dashboards and reports',
      'Analyze data related to applications, users, and performance',
      'Work with product and operations teams to define metrics',
      'Ensure data accuracy and consistency',
    ],
    requirements: [
      'Experience with BI tools (Power BI, Tableau, Looker, etc.)',
      'Strong SQL skills',
      'Understanding of data modeling and reporting best practices',
      'Ability to explain insights to non-technical stakeholders',
    ],
  },
  {
    id: 5,
    title: 'Sales Specialist',
    location: 'India (Chennai, Hyderabad)',
    locationType: 'On-site',
    icon: Users,
    iconColor: 'from-rose-500 to-pink-500',
    overview: 'The Sales Specialist will focus on acquiring new customers, explaining FirstStep services, and helping candidates choose the right plans.',
    responsibilities: [
      'Engage with prospective customers via calls, email, and chat',
      'Understand customer needs and recommend suitable plans',
      'Maintain CRM records and follow-up pipelines',
      'Work closely with marketing and operations teams',
    ],
    requirements: [
      'Strong communication and interpersonal skills',
      'Experience in inside sales or customer-facing roles',
      'Comfortable with targets and performance metrics',
      'Familiarity with SaaS or service-based sales is a plus',
    ],
  },
  {
    id: 6,
    title: 'Sales Specialist',
    location: 'Canada',
    locationType: 'Remote',
    icon: Users,
    iconColor: 'from-red-500 to-rose-500',
    overview: 'This role focuses on expanding FirstStep\'s presence in the Canadian market by engaging with students and early-career professionals.',
    responsibilities: [
      'Conduct consultations with prospective clients',
      'Drive plan sign-ups and conversions',
      'Build long-term customer relationships',
      'Provide market feedback to leadership',
    ],
    requirements: [
      'Experience in sales or customer success',
      'Excellent communication skills',
      'Understanding of the Canadian job market is a plus',
      'Self-driven and goal-oriented',
    ],
  },
  {
    id: 7,
    title: 'Customer Representative',
    location: 'Australia',
    locationType: 'Remote',
    icon: MessageSquare,
    iconColor: 'from-sky-500 to-blue-500',
    overview: 'As a Customer Representative, you will be the first point of contact for customers, ensuring a smooth and positive experience.',
    responsibilities: [
      'Handle customer queries via chat, email, and calls',
      'Guide users through FirstStep services and dashboard',
      'Coordinate with internal teams for issue resolution',
      'Maintain high customer satisfaction standards',
    ],
    requirements: [
      'Strong communication and problem-solving skills',
      'Customer support or service experience preferred',
      'Ability to work in Australian time zones',
      'Attention to detail and empathy',
    ],
  },
  {
    id: 8,
    title: 'Content Lead (Social Media)',
    location: 'India',
    locationType: 'Hybrid',
    icon: Megaphone,
    iconColor: 'from-violet-500 to-purple-500',
    overview: 'We are looking for a Content Lead to own and grow FirstStep\'s social media presence across platforms.',
    responsibilities: [
      'Plan and execute social media content strategy',
      'Create posts, reels, and short-form videos',
      'Track engagement metrics and optimize content',
      'Collaborate with marketing and design teams',
    ],
    requirements: [
      'Strong understanding of social media platforms',
      'Content creation and copywriting skills',
      'Experience with analytics and growth strategies',
      'Creative mindset with execution focus',
    ],
  },
  {
    id: 9,
    title: 'Full Stack Software Developer',
    location: 'USA',
    locationType: 'Remote',
    icon: Globe,
    iconColor: 'from-indigo-500 to-blue-500',
    overview: 'This role focuses on building and scaling platform features for US-based users and integrations.',
    responsibilities: [
      'Develop end-to-end web application features',
      'Collaborate with cross-functional global teams',
      'Improve platform scalability and reliability',
      'Contribute to technical architecture decisions',
    ],
    requirements: [
      'Strong full stack development experience',
      'Expertise in React, Node.js, and databases',
      'Experience with cloud infrastructure',
      'Ability to work in distributed teams',
    ],
  },
  {
    id: 10,
    title: 'Application In-Charge',
    location: 'India (Remote) - UK & Australia Time Zones',
    locationType: 'Remote',
    icon: ClipboardList,
    iconColor: 'from-teal-500 to-cyan-500',
    overview: 'Application In-Charges are responsible for manually submitting job applications on behalf of clients with high accuracy and attention to detail.',
    responsibilities: [
      'Submit job applications manually for assigned clients',
      'Customize resumes and application responses per role',
      'Track applications and update dashboards',
      'Coordinate with internal teams and clients',
    ],
    requirements: [
      'Strong attention to detail',
      'Excellent written English skills',
      'Familiarity with job portals and ATS systems',
      'Ability to work UK and Australia time zones',
    ],
  },
];

const JobCard: React.FC<{ job: JobListing }> = ({ job }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const IconComponent = job.icon;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Card Header */}
      <div 
        className="p-6 cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 bg-gradient-to-br ${job.iconColor} rounded-xl flex items-center justify-center flex-shrink-0`}>
            <IconComponent size={24} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-['Geologica'] text-lg font-semibold text-[#023345] mb-1">
              {job.title}
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                {job.location}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                job.locationType === 'Remote' 
                  ? 'bg-green-100 text-green-700'
                  : job.locationType === 'Hybrid'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {job.locationType}
              </span>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            {isExpanded ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
          </button>
        </div>
        
        <p className="font-['Geologica'] text-gray-600 text-sm mt-3 line-clamp-2">
          {job.overview}
        </p>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-6 pb-6 border-t border-gray-100 pt-4 animate-fadeIn">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Responsibilities */}
            <div>
              <h4 className="font-['Geologica'] font-semibold text-[#023345] mb-3 flex items-center gap-2">
                <Briefcase size={16} />
                Responsibilities
              </h4>
              <ul className="space-y-2">
                {job.responsibilities.map((item, index) => (
                  <li key={index} className="font-['Geologica'] text-sm text-gray-600 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-[#023345] rounded-full mt-1.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Requirements */}
            <div>
              <h4 className="font-['Geologica'] font-semibold text-[#023345] mb-3 flex items-center gap-2">
                <ClipboardList size={16} />
                Requirements
              </h4>
              <ul className="space-y-2">
                {job.requirements.map((item, index) => (
                  <li key={index} className="font-['Geologica'] text-sm text-gray-600 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-[#0891b2] rounded-full mt-1.5 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Apply Button */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <a
              href={`mailto:careers@firststepjob.com?subject=Application for ${job.title}&body=Hi FirstStep Team,%0D%0A%0D%0AI am interested in applying for the ${job.title} position.%0D%0A%0D%0APlease find my details below:%0D%0A%0D%0AName:%0D%0APhone:%0D%0AExperience:%0D%0A%0D%0AThank you!`}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#023345] text-white font-['Geologica'] font-medium rounded-lg hover:bg-[#034a63] transition-colors"
            >
              <Send size={16} />
              Apply Now
            </a>
          </div>
        </div>
      )}
    </div>
  );
};

const CareersPage: React.FC = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<string>('all');

  const locations = ['all', 'India', 'USA', 'Canada', 'Australia'];
  
  const filteredJobs = filter === 'all' 
    ? jobListings 
    : jobListings.filter(job => job.location.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="min-h-screen bg-[#f5f9fa]">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#023345] via-[#034a63] to-[#023345]" />
          {/* Animated background pattern */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-full h-full">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute rounded-full bg-white/10"
                  style={{
                    width: Math.random() * 100 + 50,
                    height: Math.random() * 100 + 50,
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animation: `float ${Math.random() * 10 + 10}s ease-in-out infinite`,
                    animationDelay: `${Math.random() * 5}s`,
                  }}
                />
              ))}
            </div>
          </div>
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-5">
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <defs>
                <pattern id="career-grid" width="8" height="8" patternUnits="userSpaceOnUse">
                  <path d="M 8 0 L 0 0 0 8" fill="none" stroke="white" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#career-grid)" />
            </svg>
          </div>
          {/* Decorative elements */}
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        </div>

        {/* Back Button */}
        <div className="relative z-10 pt-6 px-4 sm:px-8 md:px-16 lg:px-24">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition-colors font-medium"
          >
            <ArrowLeft size={20} />
            <span className="font-['Geologica'] text-sm">Back to Home</span>
          </button>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 px-4 sm:px-8 md:px-16 lg:px-24 py-16 sm:py-20 md:py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
            <Sparkles size={16} className="text-yellow-300" />
            <span className="text-white/90 text-sm font-['Geologica'] font-medium">Join Our Team</span>
          </div>
          <h1 className="font-['Geologica'] text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight">
            Careers at FirstStep
          </h1>
          <p className="font-['Geologica'] text-lg sm:text-xl text-white/80 max-w-3xl mx-auto font-light leading-relaxed mb-8">
            At FirstStep, we're building a human-first career support platform that helps job seekers 
            apply smarter, prepare better, and grow faster. We're looking for people who value 
            <span className="text-white font-medium"> ownership</span>, 
            <span className="text-white font-medium"> clarity</span>, and 
            <span className="text-white font-medium"> impact</span>.
          </p>
          
          {/* Stats */}
          <div className="flex flex-wrap justify-center gap-8 mt-8">
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-white">{jobListings.length}</div>
              <div className="text-white/70 text-sm font-['Geologica']">Open Positions</div>
            </div>
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-white">4+</div>
              <div className="text-white/70 text-sm font-['Geologica']">Countries</div>
            </div>
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-white">100%</div>
              <div className="text-white/70 text-sm font-['Geologica']">Human-First</div>
            </div>
          </div>
        </div>

        {/* Wave Divider */}
        <div className="relative z-10">
          <svg className="w-full h-16 sm:h-24" viewBox="0 0 1440 100" preserveAspectRatio="none">
            <path
              fill="#f5f9fa"
              d="M0,50 C360,100 1080,0 1440,50 L1440,100 L0,100 Z"
            />
          </svg>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 sm:px-8 md:px-16 lg:px-24 py-12 sm:py-16">
        {/* Filter Section */}
        <div className="max-w-6xl mx-auto mb-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-['Geologica'] text-gray-600 font-medium">Filter by location:</span>
            <div className="flex flex-wrap gap-2">
              {locations.map((loc) => (
                <button
                  key={loc}
                  onClick={() => setFilter(loc)}
                  className={`px-4 py-2 rounded-full font-['Geologica'] text-sm font-medium transition-all ${
                    filter === loc
                      ? 'bg-[#023345] text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {loc === 'all' ? 'All Locations' : loc}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Job Listings */}
        <div className="max-w-6xl mx-auto">
          <div className="grid gap-4">
            {filteredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {filteredJobs.length === 0 && (
            <div className="text-center py-12">
              <p className="font-['Geologica'] text-gray-500 text-lg">
                No positions available for this location currently.
              </p>
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div className="max-w-4xl mx-auto mt-16">
          <div className="bg-gradient-to-r from-[#023345] via-[#034a63] to-[#023345] rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute w-64 h-64 bg-white/5 rounded-full -top-32 -left-32" />
              <div className="absolute w-48 h-48 bg-white/5 rounded-full -bottom-24 -right-24" />
            </div>
            
            <div className="relative z-10">
              <h3 className="font-['Geologica'] text-2xl sm:text-3xl font-bold text-white mb-4">
                Don't See Your Role?
              </h3>
              <p className="font-['Geologica'] text-white/80 text-base sm:text-lg mb-8 max-w-xl mx-auto">
                We're always looking for talented individuals. Send us your resume and we'll keep you in mind for future opportunities.
              </p>
              <a
                href="mailto:careers@firststepjob.com?subject=General Application&body=Hi FirstStep Team,%0D%0A%0D%0AI am interested in joining FirstStep. Please find my resume attached.%0D%0A%0D%0AThank you!"
                className="inline-flex items-center gap-2 px-8 py-3 bg-white text-[#023345] font-['Geologica'] font-semibold rounded-xl hover:bg-gray-100 transition-colors shadow-lg"
              >
                <Send size={18} />
                Send Your Resume
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Custom Styles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Footer spacing */}
      <div className="h-16" />
    </div>
  );
};

export default CareersPage;
