import { sparks, tlk, roima } from "../assets/images";

import * as icons from "../assets/icons";

// Skills follow the groups on the resume.
export const skills = [
    // Languages
    { imageUrl: icons.c, name: "C", type: "Languages" },
    { imageUrl: icons.cpp, name: "C++", type: "Languages" },
    { imageUrl: icons.csharp, name: "C#", type: "Languages" },
    { imageUrl: icons.python, name: "Python", type: "Languages" },
    { imageUrl: icons.javascript, name: "JavaScript", type: "Languages" },
    { imageUrl: icons.typescript, name: "TypeScript", type: "Languages" },
    { imageUrl: icons.sql, name: "SQL", type: "Languages" },

    // Frontend
    { imageUrl: icons.react, name: "React.js", type: "Frontend" },
    { imageUrl: icons.nextjs, name: "Next.js", type: "Frontend" },
    { imageUrl: icons.tailwindcss, name: "Tailwind CSS", type: "Frontend" },
    { imageUrl: icons.redux, name: "Redux Toolkit", type: "Frontend" },
    { imageUrl: icons.zustand, name: "Zustand", type: "Frontend" },

    // Backend
    { imageUrl: icons.dotnet, name: "ASP.NET Core", type: "Backend" },
    { imageUrl: icons.spring, name: "Spring Boot", type: "Backend" },
    { imageUrl: icons.nodejs, name: "Node.js", type: "Backend" },
    { imageUrl: icons.express, name: "Express.js", type: "Backend" },

    // Databases
    { imageUrl: icons.postgresql, name: "PostgreSQL", type: "Databases" },
    { imageUrl: icons.sqlserver, name: "SQL Server", type: "Databases" },
    { imageUrl: icons.mongodb, name: "MongoDB", type: "Databases" },
    { imageUrl: icons.mysql, name: "MySQL", type: "Databases" },
    { imageUrl: icons.redis, name: "Redis", type: "Databases" },

    // Cloud & Tools
    { imageUrl: icons.aws, name: "AWS", type: "Cloud & Tools" },
    { imageUrl: icons.docker, name: "Docker", type: "Cloud & Tools" },
    { imageUrl: icons.supabase, name: "Supabase", type: "Cloud & Tools" },
    { imageUrl: icons.git, name: "Git", type: "Cloud & Tools" },
    { imageUrl: icons.github, name: "GitHub", type: "Cloud & Tools" },
    { imageUrl: icons.postman, name: "Postman", type: "Cloud & Tools" },
];

export const experiences = [
    {
        title: "Junior Software Engineer",
        company_name: "Roima Intelligence India",
        icon: roima,
        iconBg: "#e5e7eb",
        date: "Jul 2026 - Present",
        points: [
            "Contributing to TilliT, a cloud-native MES platform that helps manufacturers build digital plants, integrate local PLC data and manage production operations.",
            "Developing and enhancing enterprise software and internal libraries, with hands-on exposure to AVEVA MES, PI and related industrial solutions across cloud and client-server environments.",
        ],
    },
    {
        title: "Software Engineering Intern",
        company_name: "Roima Intelligence India",
        icon: roima,
        iconBg: "#e5e7eb",
        date: "Jan 2026 - Jul 2026",
        points: [
            "Completed enterprise-focused training and developed applications using ASP.NET Core, Spring Boot, React.js and REST APIs.",
            "Built a Recruitment Management System and an HRMS platform.",
        ],
    },
    {
        title: "Full Stack Development Intern",
        company_name: "TLK Industries Pvt Ltd",
        icon: tlk,
        iconBg: "#b7e4c7",
        date: "May 2025 - Jun 2025",
        points: [
            "Developed and maintained web applications using Next.js, Node.js, Express.js and PostgreSQL.",
            "Built REST APIs, collaborated through Git, and deployed on AWS (EC2, RDS, Lambda, Amplify, Cognito).",
        ],
    },
    {
        title: "React.js Developer",
        company_name: "Sparks to Ideas",
        icon: sparks,
        iconBg: "#accbe1",
        date: "May 2024 - Jun 2024",
        points: [
            "Contributed to a live event management web app in React.js: responsive UI components, event scheduling and attendee management.",
            "Integrated backend APIs and worked with React hooks and routing in a collaborative team.",
        ],
    },
];

export const certifications = [
    {
        name: "AWS Certified Solutions Architect – Associate (SAA-C03)",
        issuer: "Amazon Web Services",
        link: "https://cp.certmetrics.com/amazon/en/public/verify/credential/aed87977224a47ed9de08f1eb7777ebd",
    },
    {
        name: "Microsoft Certified: Azure AI Fundamentals (AI-900)",
        issuer: "Microsoft",
        link: "https://learn.microsoft.com/api/credentials/share/en-us/HarshPatel-6372/44205EA338BE7C61?sharingId=27A79060A0ADA542",
    },
    {
        name: "Node.js & MongoDB: Developing Back-end Database Applications",
        issuer: "IBM",
        link: null,
    },
    {
        name: "Software Engineer",
        issuer: "HackerRank",
        link: "https://www.hackerrank.com/certificates/bc7d366b9721",
    },
];

export const education = {
    degree: "B.Tech, Computer Engineering",
    school: "Devang Patel Institute of Advanced Technology and Research, CHARUSAT",
    years: "2022 - 2026",
    cgpa: "9.13",
};

export const socialLinks = [
    {
        name: 'Contact',
        iconUrl: icons.contact,
        link: 'tel:+919723247551',
    },
    {
        name: 'GitHub',
        iconUrl: icons.github,
        link: 'https://github.com/Harsh260105',
    },
    {
        name: 'LinkedIn',
        iconUrl: icons.linkedin,
        link: 'https://www.linkedin.com/in/harsh-patel-b85303256/',
    },
    {
        name: 'Instagram',
        iconUrl: icons.instagram,
        link: 'https://www.instagram.com/harsh_patel_0265/',
    }
];

// iconUrl: small icon (harsh-patel-portfolio cards). image: cover photo (Harsh-W cards).
// link: null means the code isn't public yet. status: optional badge, e.g. "In progress".
export const projects = [
    {
        iconUrl: icons.dotnet,
        category: 'Distributed Systems',
        name: 'Distributed Job Queue Engine',
        techStack: "ASP.NET Core, RabbitMQ, MassTransit, PostgreSQL, React.js, SignalR, Docker, OpenTelemetry, Prometheus",
        description: [
            "Distributed background job processor with decoupled worker services, reliable messaging and a live React dashboard.",
            "Transactional Outbox pattern, so a job and its message are saved together before anything reaches RabbitMQ.",
            "Idempotent consumers, exponential backoff retries and dead-letter queues, with APIs to requeue failed jobs by hand.",
            "Real-time job tracking in React over SignalR, with OpenTelemetry and Prometheus for monitoring.",
        ],
        link: null,
    },
    {
        iconUrl: icons.jobseekerT,
        image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&h=600&fit=crop&crop=center",
        theme: 'btn-back-blue',
        category: 'Recruitment',
        name: 'Recruitment Management Portal',
        techStack: "ASP.NET Core (.NET 8), EF Core, SQL Server, Hangfire, React 19, TypeScript, Zustand, React Query, Tailwind CSS",
        description: [
            "Full-stack hiring platform covering the whole candidate lifecycle: job postings, applications, interviews, offers and analytics.",
            "JWT authentication with role-based access, and separate candidate, recruiter and HR/admin dashboards.",
            "Interview scheduling with conflict detection, Jitsi meeting links, evaluation forms and email invitations.",
            "Hangfire background jobs for offer expiry, job closures and reminders, on a layered ASP.NET Core API.",
        ],
        link: 'https://github.com/Harsh260105/Recruitment-Process-Management',
    },
    {
        iconUrl: icons.stats,
        image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=600&fit=crop&crop=center",
        theme: 'btn-back-red',
        category: 'Finance',
        name: 'FinWise',
        techStack: "Next.js, Supabase, Prisma, Clerk, Gemini API, ArcJet, Inngest",
        description: [
            "Personal finance app with multiple accounts, a monthly budget and AI receipt scanning.",
            "Gemini API reads a photo of a receipt and fills in the transaction for you to check.",
            "Inngest runs recurring transactions and emails budget alerts and monthly reports.",
            "Clerk for authentication and ArcJet for rate limiting.",
        ],
        link: 'https://github.com/Harsh260105/FinWise',
    },
    {
        iconUrl: icons.propertyO,
        image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=600&fit=crop&crop=center",
        theme: 'btn-back-green',
        category: 'Real Estate',
        name: 'Urban Axis',
        techStack: "React.js, SCSS, Node.js, Express.js, MongoDB, Prisma, Leaflet, Cloudinary, Socket.io",
        description: [
            "MERN-stack real estate platform with property listings, interactive maps and image uploads, built in a team of three.",
            "Real-time chat between buyers and owners using Socket.io.",
            "JWT-based authentication and Cloudinary for media storage.",
            "Search filters, saved listings and user profiles.",
        ],
        link: 'https://github.com/Harsh260105/Urban-Axis',
    },
    {
        iconUrl: icons.go,
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=600&fit=crop&crop=center",
        theme: 'btn-back-orange',
        category: 'Systems',
        name: 'steadybeat',
        status: 'In progress',
        techStack: "Go, Python, TimescaleDB (PostgreSQL), nginx, mutual TLS, React, TypeScript, Podman / Docker Compose",
        description: [
            "Health telemetry for my own devices: a Go agent on each one collects CPU, memory, disk, battery, network and security data and ships it to a central server.",
            "Rides out outages: batches wait in a crash-safe, CRC-checked queue on disk until the server acknowledges them.",
            "Devices enroll with a one-time token and a pinned CA, then authenticate over mutual TLS with auto-renewing client certificates.",
            "At-least-once delivery with per-batch deduplication gives exactly-once results in TimescaleDB hypertables with compression and hourly rollups.",
        ],
        link: null,
    },
    {
        iconUrl: icons.fastapi,
        image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop&crop=center",
        theme: 'btn-back-pink',
        category: 'AI',
        name: 'tokenweir',
        status: 'In progress',
        techStack: "Python, FastAPI, Redis, Lua, PostgreSQL, OpenTelemetry, Prometheus, Grafana, Podman / Docker Compose",
        description: [
            "One OpenAI-compatible endpoint in front of several LLM providers, with a key, budget and rate limits for each team.",
            "Retries, circuit breakers and failover keep requests going when a provider is down, also for streams until the first token.",
            "Reserves the highest possible cost before each call and settles the real one after, in atomic Lua scripts, so parallel requests can't overspend together.",
            "Masks emails, card numbers and API keys before a provider sees them and puts them back in the answer. Traced with OpenTelemetry, with Prometheus metrics in Grafana.",
        ],
        link: null,
    },
];
