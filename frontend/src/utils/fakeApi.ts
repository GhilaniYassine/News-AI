export interface Newsletter {
  id: string;
  title: string;
  source: string;
  category: 'Tech' | 'Finance' | 'World' | 'Health' | 'Culture' | 'Sports' | 'Environment';
  tags: string[];
  image: string;
  excerpt: string;
  content: string;
  summary: string;
  readTime: number;
}

export const mockNewsletters: Newsletter[] = [
  {
    id: '1',
    title: 'AI Chip Revolution Reshapes Data Centers',
    source: 'Tech Orbit Daily',
    category: 'Tech',
    tags: ['AI', 'Chips', 'Startups'],
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=400&fit=crop',
    excerpt: 'Major breakthrough in AI processing units drives unprecedented demand across cloud providers.',
    content: `The artificial intelligence chip market has witnessed explosive growth as data centers scramble to upgrade their infrastructure. Leading manufacturers report unprecedented demand for specialized AI processors.

    Recent developments show a 340% increase in AI chip orders from major cloud providers. Companies like NVIDIA, AMD, and newer entrants are struggling to meet demand as organizations rush to implement generative AI capabilities.

    Industry experts predict this trend will continue as AI workloads become more sophisticated. The shift represents the most significant hardware evolution since the transition to mobile computing.

    "We're seeing a fundamental transformation in how computational power is deployed," says Dr. Sarah Chen, semiconductor analyst at TechInsight. "This isn't just about faster processors - it's about reimagining the entire data center architecture."

    The implications extend beyond technology companies. Financial institutions, healthcare organizations, and manufacturing companies are all investing heavily in AI infrastructure to remain competitive.

    As this revolution unfolds, smaller companies face challenges accessing the latest AI hardware due to supply constraints and high costs. This digital divide could reshape entire industries in the coming years.`,
    summary: 'AI chip demand surges 340% as data centers upgrade infrastructure for generative AI workloads, creating supply shortages and reshaping the semiconductor industry.',
    readTime: 4,
  },
  {
    id: '2',
    title: 'Crypto Markets Signal Major Policy Shifts',
    source: 'Crypto Pulse Weekly',
    category: 'Finance',
    tags: ['Crypto', 'Macro', 'Regulation'],
    image: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=800&h=400&fit=crop',
    excerpt: 'Regulatory clarity emerges as institutional adoption reaches new milestones.',
    content: `Cryptocurrency markets are experiencing a paradigm shift as regulatory frameworks become clearer and institutional adoption accelerates. Recent policy announcements from major economies signal a more structured approach to digital assets.

    The European Union's Markets in Crypto-Assets (MiCA) regulation and similar initiatives in Asia-Pacific regions are providing the clarity that institutional investors have long sought. This regulatory certainty is driving unprecedented capital inflows.

    Bitcoin and Ethereum have seen sustained institutional interest, with pension funds and sovereign wealth funds allocating significant portions of their portfolios to digital assets. The total institutional crypto holdings now exceed $200 billion globally.

    "We're witnessing the maturation of an entire asset class," notes Maria Rodriguez, Chief Investment Officer at Digital Asset Management. "The infrastructure, regulation, and institutional appetite have aligned in a way we haven't seen before."

    Central Bank Digital Currencies (CBDCs) are also gaining momentum, with over 80 countries exploring or piloting digital versions of their national currencies. This development could fundamentally alter the global monetary system.

    The convergence of traditional finance and digital assets is creating new opportunities for innovation while presenting challenges for existing financial institutions that must adapt quickly to remain relevant.`,
    summary: 'Regulatory clarity and institutional adoption drive crypto markets to new heights, with over $200B in institutional holdings signaling mainstream acceptance.',
    readTime: 3,
  },
  {
    id: '3',
    title: 'Global Energy Transition Accelerates',
    source: 'Global Brief',
    category: 'World',
    tags: ['Geopolitics', 'Energy', 'Climate'],
    image: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=800&h=400&fit=crop',
    excerpt: 'International cooperation on renewable energy reaches unprecedented levels amid geopolitical shifts.',
    content: `The global energy transition has reached a critical inflection point as nations accelerate renewable energy deployment amid shifting geopolitical dynamics. Recent international agreements signal a coordinated effort to reduce fossil fuel dependence.

    Solar and wind installations have broken records for three consecutive quarters, with developing nations leading the charge in new capacity additions. The cost of renewable energy has dropped below fossil fuels in most markets globally.

    Strategic partnerships between nations are reshaping energy supply chains. The recent agreement between Nordic countries and North African nations to develop green hydrogen corridors represents a new model for international energy cooperation.

    "We're seeing the emergence of new energy superpowers," explains Dr. James Thompson, Director of the Global Energy Institute. "Countries with abundant renewable resources are leveraging their advantages to build new forms of geopolitical influence."

    The transition is creating both opportunities and challenges. While renewable energy jobs are growing rapidly, traditional energy-dependent regions face economic disruption that requires careful management and investment in worker retraining.

    Energy security concerns have also accelerated the transition, with nations seeking to reduce dependence on volatile fossil fuel markets through domestic renewable energy production and regional cooperation agreements.`,
    summary: 'Global renewable energy cooperation reaches new heights as nations reduce fossil fuel dependence, creating new geopolitical dynamics and energy partnerships.',
    readTime: 5,
  },
  {
    id: '4',
    title: 'Mental Health Innovation in Digital Therapeutics',
    source: 'Health Matters',
    category: 'Health',
    tags: ['Mental Health', 'Digital Health', 'Innovation'],
    image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=400&fit=crop',
    excerpt: 'Digital therapeutics platforms show promising results in treating anxiety and depression.',
    content: `Digital therapeutics are revolutionizing mental health treatment as new platforms demonstrate clinical efficacy comparable to traditional therapy methods. Recent studies show significant improvements in patient outcomes through AI-powered interventions.

    The COVID-19 pandemic accelerated adoption of digital mental health tools, but recent data suggests these platforms are becoming permanent fixtures in healthcare systems worldwide. Patient engagement rates exceed 80% for leading platforms.

    Cognitive Behavioral Therapy (CBT) apps are showing particular promise, with randomized controlled trials demonstrating effectiveness in treating anxiety and depression. The scalability of these solutions addresses the global shortage of mental health professionals.

    "Digital therapeutics represent a fundamental shift in how we deliver mental healthcare," says Dr. Lisa Park, Chief Medical Officer at MindTech Solutions. "We can now provide evidence-based interventions at scale while maintaining personalization."

    Regulatory bodies are establishing frameworks for digital therapeutics approval, treating them similarly to pharmaceutical interventions. This regulatory pathway is encouraging investment and innovation in the sector.

    The integration of wearable devices and real-time monitoring is enabling preventive mental health interventions, potentially identifying and addressing mental health challenges before they become severe. This proactive approach could transform population health outcomes.`,
    summary: 'Digital therapeutics platforms achieve 80% patient engagement rates, demonstrating clinical efficacy in treating mental health conditions at scale.',
    readTime: 4,
  },
  {
    id: '5',
    title: 'Streaming Wars Enter New Phase',
    source: 'Culture Wire',
    category: 'Culture',
    tags: ['Entertainment', 'Technology', 'Media'],
    image: 'https://images.unsplash.com/photo-1489599511276-ac2043dd0554?w=800&h=400&fit=crop',
    excerpt: 'Interactive content and AI-generated programming reshape the entertainment landscape.',
    content: `The streaming entertainment industry is entering a new phase characterized by interactive content and AI-generated programming. Traditional content creation models are being disrupted by technology-driven innovations.

    Interactive storytelling platforms are gaining traction, allowing viewers to influence narrative outcomes in real-time. This engagement model is showing higher retention rates and deeper audience connection compared to passive viewing experiences.

    Artificial intelligence is increasingly being used for content creation, from script writing to video editing. Some platforms are experimenting with fully AI-generated short-form content that adapts to individual viewer preferences in real-time.

    "We're moving beyond the Netflix model of recommendation algorithms to truly personalized content creation," explains Sarah Johnson, Media Technology Analyst. "The content itself becomes dynamic and responsive to audience behavior."

    The economic implications are significant. Production costs for personalized content could be dramatically lower than traditional high-budget productions, while potentially delivering higher engagement and subscription retention.

    Live streaming and social commerce integration are creating new revenue streams beyond traditional subscription models. Creators are monetizing real-time audience interaction through virtual goods, merchandise, and direct fan funding.

    This evolution is challenging traditional media companies to rethink their business models and invest heavily in technology infrastructure to remain competitive in an increasingly interactive entertainment landscape.`,
    summary: 'Interactive content and AI-generated programming transform streaming entertainment, offering personalized experiences with higher engagement than traditional media.',
    readTime: 3,
  },
  {
    id: '6',
    title: 'Central Bank Digital Currencies Gain Momentum',
    source: 'MacroLens FX',
    category: 'Finance',
    tags: ['CBDC', 'Monetary Policy', 'Digital Finance'],
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=400&fit=crop',
    excerpt: 'Major economies advance CBDC pilots as digital payment infrastructure evolves.',
    content: `Central Bank Digital Currencies (CBDCs) are gaining significant momentum as major economies advance from research to pilot implementations. These digital versions of national currencies could reshape global monetary systems within the decade.

    The European Central Bank's digital euro project has entered advanced testing phases, with real-world pilots launched across multiple member states. Early results show strong public acceptance and technical feasibility.

    China's digital yuan continues to expand, now covering major metropolitan areas and integrating with international trade settlements. The system processes millions of transactions daily with near-instantaneous settlement times.

    "CBDCs represent the most significant monetary innovation since the abandonment of the gold standard," notes Professor Michael Chen, Monetary Economics at London School of Economics. "They offer central banks unprecedented tools for monetary policy implementation."

    The implications for commercial banking are profound. CBDCs could enable direct central bank relationships with citizens, potentially reducing the intermediary role of commercial banks in certain transactions.

    Cross-border payment efficiency could improve dramatically, with instant settlement between CBDC systems eliminating traditional correspondent banking delays and costs. This could particularly benefit developing economies and small businesses engaged in international trade.

    Privacy and surveillance concerns remain significant challenges that central banks must address to ensure public acceptance while maintaining the benefits of digital currency systems.`,
    summary: 'CBDC pilots expand globally as central banks near implementation of digital currencies that could revolutionize monetary policy and cross-border payments.',
    readTime: 4,
  },
  {
    id: '7',
    title: 'Sustainable Sports Infrastructure Revolution',
    source: 'Sportline Highlights',
    category: 'Sports',
    tags: ['Sustainability', 'Infrastructure', 'Innovation'],
    image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&h=400&fit=crop',
    excerpt: 'Carbon-neutral venues and eco-friendly technologies transform professional sports.',
    content: `Professional sports are undergoing a sustainability revolution as venues implement carbon-neutral operations and eco-friendly technologies. Major leagues are setting ambitious environmental targets that are reshaping industry practices.

    The latest generation of sports stadiums feature solar panel arrays, rainwater harvesting systems, and advanced waste management technologies. Some venues are achieving net-positive energy production, selling excess power back to local grids.

    Fan engagement with sustainability initiatives has exceeded expectations, with eco-friendly merchandise and carbon offset programs showing strong adoption rates. Teams are leveraging environmental initiatives as competitive advantages in fan loyalty.

    "Sustainability has become a performance metric as important as wins and losses," says David Martinez, Sustainability Director for the Professional Sports Alliance. "Fans, especially younger demographics, are choosing teams based on environmental values."

    Technology integration includes smart building systems that optimize energy consumption in real-time, reducing operational costs while minimizing environmental impact. Some venues report 40% reductions in energy usage through these systems.

    The circular economy is being embraced through equipment recycling programs, sustainable food service operations, and partnerships with local environmental organizations. These initiatives create community connections beyond traditional fan engagement.

    International sporting events are establishing new sustainability standards, with host cities required to demonstrate carbon neutrality and waste reduction targets as part of their bid processes.`,
    summary: 'Sports venues achieve carbon neutrality through innovative technologies and sustainability programs, with fans driving demand for environmentally responsible operations.',
    readTime: 3,
  },
  {
    id: '8',
    title: 'Ocean Conservation Technology Breakthroughs',
    source: 'EcoWatch',
    category: 'Environment',
    tags: ['Ocean', 'Conservation', 'Technology'],
    image: 'https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=800&h=400&fit=crop',
    excerpt: 'Advanced monitoring systems and cleanup technologies show promise for marine ecosystem restoration.',
    content: `Ocean conservation efforts are being revolutionized by advanced monitoring systems and innovative cleanup technologies that offer new hope for marine ecosystem restoration. Recent breakthroughs are enabling unprecedented scale and precision in conservation efforts.

    Autonomous underwater vehicles equipped with AI-powered sensors are mapping ocean health in real-time, providing scientists with comprehensive data on pollution levels, biodiversity, and ecosystem changes. This data is informing targeted conservation strategies.

    Plastic waste collection systems are achieving significant milestones, with next-generation ocean cleanup arrays removing tons of debris from major garbage patches. The collected materials are being recycled into new products, creating circular economy solutions.

    "We're finally matching the scale of the problem with the scale of our response," explains Dr. Rachel Torres, Marine Conservation Technology Institute. "These technologies are force multipliers that amplify human conservation efforts exponentially."

    Coral reef restoration projects are using 3D printing and genetic techniques to accelerate reef recovery. Printed reef structures provide immediate habitat while genetically resilient coral species are being developed to withstand warming ocean temperatures.

    Satellite monitoring networks now provide global coverage of illegal fishing activities, enabling real-time enforcement actions. This technology is particularly important for protecting marine protected areas and endangered species habitats.

    Public-private partnerships are scaling these technologies rapidly, with significant investment flowing into ocean tech startups that demonstrate both environmental impact and commercial viability.`,
    summary: 'Ocean conservation technology achieves major breakthroughs with AI-powered monitoring and cleanup systems enabling large-scale marine ecosystem restoration.',
    readTime: 4,
  }
];

export const getNewslettersByCategory = (category: Newsletter['category']) => {
  return mockNewsletters.filter(newsletter => newsletter.category === category);
};

export const getNewsletterById = (id: string) => {
  return mockNewsletters.find(newsletter => newsletter.id === id);
};

export const getAllNewsletters = () => {
  return mockNewsletters;
};

export const searchNewsletters = (query: string) => {
  const lowerQuery = query.toLowerCase();
  return mockNewsletters.filter(newsletter => 
    newsletter.title.toLowerCase().includes(lowerQuery) ||
    newsletter.content.toLowerCase().includes(lowerQuery) ||
    newsletter.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  );
};