export interface Publication {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  fullTitle: string;
  publisher: string;
  publishedDate: string;
  amazonUrl: string;
  cover: { src: string; width: number; height: number };
  tagline: string;
  summary: string;
  pages?: number;
  isbn?: string;
  formats: readonly string[];
}

export const publications: readonly Publication[] = [
  {
    id: "aws-cloud-migration-modern-approach",
    slug: "aws-cloud-migration",
    title: "AWS Cloud Migration",
    subtitle: "A Modern Approach",
    fullTitle: "AWS Cloud Migration: A Modern Approach",
    publisher: "De Gruyter Brill",
    publishedDate: "Aug 16, 2025",
    amazonUrl: "https://www.amazon.in/dp/1501523783",
    cover: {
      src: "/publications/aws-cloud-migration.jpg",
      width: 1165,
      height: 1500,
    },
    tagline: "A practical reference for migrating and modernizing on AWS.",
    summary:
      "Architects and IT teams use this book to plan an Amazon Web Services migration from first assessment through modernization. It explains core AWS services, migration strategies, and tools including Application Discovery Service, Application Migration Service, and Database Migration Service, with guidance on moving workloads and data and on controlling cost. It also covers the Cloud Adoption Framework, the Well-Architected Framework, and where generative AI can sharpen assessment and execution.",
    pages: 435,
    isbn: "978-1501523786",
    formats: ["Paperback", "eBook"],
  },
  {
    id: "artificial-intelligence-in-depth-introduction",
    slug: "artificial-intelligence",
    title: "Artificial Intelligence",
    subtitle: "An In-Depth Introduction",
    fullTitle: "Artificial Intelligence: An In-Depth Introduction",
    publisher: "Amazon Kindle Edition",
    publishedDate: "Sep 16, 2024",
    amazonUrl: "https://www.amazon.in/dp/B0DH4KP1MT",
    cover: {
      src: "/publications/artificial-intelligence.jpg",
      width: 800,
      height: 1200,
    },
    tagline: "A plain-language introduction to how modern AI systems work.",
    summary:
      "Readers who need a clear map of artificial intelligence, rather than a research monograph, are the audience. The book explains machine learning and deep learning, then computer vision, natural language processing, generative AI, and robotic process automation. It closes on ethical questions and on what it takes to go from data to a working system, so a non-specialist can follow how modern AI is built and used.",
    pages: 240,
    isbn: "979-8895565117",
    formats: ["Paperback", "Kindle"],
  },
  {
    id: "demystifying-aws",
    slug: "demystifying-aws",
    title: "Demystifying AWS",
    subtitle: "Unleash the Power of the Cloud",
    fullTitle: "Demystifying AWS: Unleash the Power of the Cloud",
    publisher: "Amazon Kindle, Apple Books and Barnes & Noble",
    publishedDate: "Feb 15, 2024",
    amazonUrl: "https://www.amazon.in/dp/B0CVGXK73T",
    cover: {
      src: "/publications/demystifying-aws.jpg",
      width: 749,
      height: 1000,
    },
    tagline: "A hands-on path through the core Amazon Web Services.",
    summary:
      "Aspiring cloud professionals get a step-by-step introduction to Amazon Web Services, written for people building a first production footing in the cloud. The chapters move from cloud concepts and identity and access management through compute, load balancing, storage, networking, DNS, and managed databases, with exercises to practice each idea. A final case study assembles those services into a scalable application architecture.",
    pages: 462,
    formats: ["Kindle", "Paperback"],
  },
  {
    id: "cloud-migration-definitive-guide",
    slug: "cloud-migration-guide",
    title: "Cloud Migration",
    subtitle: "The Definitive Guide",
    fullTitle: "Cloud Migration: The Definitive Guide",
    publisher: "Amazon Kindle Edition",
    publishedDate: "Oct 2, 2023",
    amazonUrl: "https://www.amazon.in/dp/B0CK555YT5",
    cover: {
      src: "/publications/cloud-migration-guide.jpg",
      width: 938,
      height: 1500,
    },
    tagline: "A structured playbook for moving an enterprise to the cloud.",
    summary:
      "IT professionals and decision-makers get a structured view of moving systems to the cloud. This second edition contrasts traditional infrastructure with public, private, and hybrid models, then walks through seven migration strategies and the phases from discovery and assessment to planning, execution, and optimization. It surveys tools from AWS, Azure, and Google Cloud and pairs them with practices taken from real migration programs.",
    pages: 353,
    formats: ["Kindle", "Paperback", "Second Edition"],
  },
];
