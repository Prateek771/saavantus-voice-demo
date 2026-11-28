export interface Publication {
  id: string;
  title: string;
  subtitle?: string;
  fullTitle: string;
  publisher: string;
  publishedDate: string;
  editionLabel: string;
  year: string;
  topic: string;
  description?: string;
  amazonUrl: string;
  coverTone: "ivory" | "sand" | "parchment" | "stone";
}

export const publications: readonly Publication[] = [
  {
    id: "aws-cloud-migration-modern-approach",
    title: "AWS Cloud Migration",
    subtitle: "A Modern Approach",
    fullTitle: "AWS Cloud Migration: A Modern Approach",
    publisher: "De Gruyter Brill",
    publishedDate: "Aug 16, 2025",
    editionLabel: "De Gruyter Brill",
    year: "2025",
    topic: "Cloud Architecture",
    description:
      "This comprehensive reference provides the reader with the necessary knowledge and tools to navigate the AWS cloud migration journey.",
    amazonUrl: "https://www.amazon.in/dp/1501523783",
    coverTone: "ivory",
  },
  {
    id: "artificial-intelligence-in-depth-introduction",
    title: "Artificial Intelligence",
    subtitle: "An In-Depth Introduction",
    fullTitle: "Artificial Intelligence: An In-Depth Introduction",
    publisher: "Amazon Kindle Edition",
    publishedDate: "Sep 16, 2024",
    editionLabel: "Kindle Edition",
    year: "2024",
    topic: "Applied AI",
    amazonUrl: "https://www.amazon.in/dp/B0DH4KP1MT",
    coverTone: "sand",
  },
  {
    id: "demystifying-aws",
    title: "Demystifying AWS",
    subtitle: "Unleash the Power of the Cloud",
    fullTitle: "Demystifying AWS: Unleash the Power of the Cloud",
    publisher: "Amazon Kindle, Apple Books and Barnes & Noble",
    publishedDate: "Feb 15, 2024",
    editionLabel: "Multi-Format",
    year: "2024",
    topic: "Hands-On AWS",
    description:
      "Dive into AWS with this guide, designed for hands-on learning.",
    amazonUrl: "https://www.amazon.in/dp/B0CVGXK73T",
    coverTone: "parchment",
  },
  {
    id: "cloud-migration-definitive-guide",
    title: "Cloud Migration",
    subtitle: "The Definitive Guide",
    fullTitle: "Cloud Migration: The Definitive Guide",
    publisher: "Amazon Kindle Edition",
    publishedDate: "Oct 2, 2023",
    editionLabel: "Kindle Edition",
    year: "2023",
    topic: "Enterprise Cloud",
    amazonUrl: "https://www.amazon.in/dp/B0CK555YT5",
    coverTone: "stone",
  },
] as const;
