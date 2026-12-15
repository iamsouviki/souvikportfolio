export const SOCIAL_LINKS = {
    email: 'souvikghosh687@gmail.com',
    phone: '+91-7001178718',
    linkedin: 'https://www.linkedin.com/in/iamsouviki',
    github: 'https://github.com/iamsouviki',
    portfolio: 'https://souvikportfolio.web.app',
    githubPages: 'https://iamsouviki.github.io/souvikportfolio/',
};

export const PERSONAL_INFO = {
    initials: 'SG',
    name: 'Souvik Ghosh',
    firstName: 'SOUVIK',
    lastName: 'GHOSH',
    eyebrow: 'JAVA SPRING BOOT · FULL-STACK & GENAI ENGINEER',
    taglinePrimary: 'Engineering scalable enterprise systems.',
    taglineItalic: 'Integrating GenAI where it counts.',
    bio: 'Software Engineer with 5+ years of experience building high-availability Java Spring Boot microservices, React & React Native applications, and production GenAI (Hybrid RAG & MCP) solutions.',
    portraitPath: './assets/images/souvik-editorial.webp',
    portraitVideoPath: './assets/images/souvik-avatar.webm',
    portraitMovPath: './assets/images/souvik-avatar.mov',
    aboutVideoPath: './assets/images/souvik-about.webm',
    aboutMovPath: './assets/images/souvik-about.mov',
    aboutPosterPath: './assets/images/souvik-editorial.webp',
    resumeUrl: 'https://drive.google.com/file/d/1HbY7VxRYM69xoh4hxY-ARCx5wnfBVzG9/view',
    location: 'Kolkata, India',
    yearsOfExperience: '5+',
};

export const ABOUT_SECTION = {
    headingTop: '5+ YEARS',
    headingItalic: 'building at scale.',
    paragraphs: [
        "I'm Souvik — an Enterprise Software Engineer with 5+ years of experience specializing in Java Spring Boot microservices, RESTful API design, DBMS optimization, containerisation, and full-stack web & mobile development.",
        'Alongside core backend & frontend architecture, I build production GenAI integrations — including Hybrid RAG pipelines (pgvector, PostgreSQL full-text, Neo4j), Model Context Protocol (MCP) workflows, and strict grounding controls.',
        'Across large-scale enterprise retail platforms, I have delivered 40% processing latency reductions, 35% faster enterprise search with Apache Solr, and 60% manual effort savings through IT batch automation.',
    ],
    metrics: [
        { value: '5+', label: 'YEARS EXPERIENCE' },
        { value: '40%', label: 'LATENCY REDUCTION' },
        { value: '8.22', label: 'B.TECH CSE CGPA' },
        { value: '2x', label: 'GOOGLE & ANTHROPIC CERTIFIED' },
    ],
};

export const SKILL_GROUPS = [
    {
        index: '01',
        category: 'Java, Spring & Backend',
        items: [
            'Java',
            'Spring Boot',
            'Spring Microservices',
            'RESTful APIs',
            'Hibernate / JPA',
            'Python',
            'FastAPI',
            'Node.js',
            'Keycloak',
        ],
    },
    {
        index: '02',
        category: 'GenAI & Agents',
        items: [
            'Generative AI',
            'LLMs & SLMs (Gemini, Llama 3, Qwen)',
            'Hybrid RAG',
            'Reciprocal Rank Fusion',
            'Cross-Encoder Reranking',
            'MCP (Model Context Protocol)',
            'Google ADK',
            'Grounding & PII Controls',
        ],
    },
    {
        index: '03',
        category: 'Databases & Search',
        items: [
            'PostgreSQL (pgvector, RLS)',
            'Neo4j',
            'MySQL',
            'Apache Solr',
            'MongoDB',
            'Redis',
            'ChromaDB',
            'MS-SQL Server',
        ],
    },
    {
        index: '04',
        category: 'Frontend & Mobile',
        items: [
            'React.js',
            'Next.js',
            'React Native',
            'TypeScript',
            'JavaScript',
            'Flutter',
            'Android (Java)',
            'Chakra UI',
            'Tailwind CSS',
        ],
    },
    {
        index: '05',
        category: 'Cloud, DevOps & Commerce',
        items: [
            'Docker',
            'Kubernetes',
            'CI/CD & Jenkins',
            'Apache Tomcat',
            'Salesforce Commerce Cloud',
            'PowerShell Automation',
            'Firebase',
            'Git / Maven',
        ],
    },
    {
        index: '06',
        category: 'Testing & Governance',
        items: [
            'pytest',
            'REST Assured',
            'Postman / Newman',
            'Spring Cloud Contract',
            'SQLGlot AST Validation',
            'WCAG 2.1',
        ],
    },
];

export const PROJECTS = [
    {
        index: '01',
        name: 'MIK AI Agents',
        meta: 'GENAI · MULTI-AGENT · HYBRID RAG',
        description:
            'Enterprise AI agent & SOP copilot platform powered by FastAPI, Google ADK, MCP, Hybrid RAG (pgvector, PostgreSQL FTS, Neo4j), cross-encoder reranking, and strict grounding controls.',
        technologies: ['Python', 'FastAPI', 'MCP', 'Google ADK', 'pgvector', 'Neo4j'],
        url: 'https://github.com/souvikmichaels/mik-ai-agents',
    },
    {
        index: '02',
        name: 'My Portfolio',
        meta: 'REACT · THREE.JS · TAILWIND CSS',
        description:
            'Interactive 3D editorial web portfolio built with React, React Three Fiber, Framer Motion, and Tailwind CSS, hosted on Firebase.',
        technologies: ['React', 'Three.js', 'Tailwind CSS', 'Firebase'],
        url: 'https://github.com/iamsouviki/souvikportfolio',
    },
    {
        index: '03',
        name: 'Tic Tac Toe (MinMax AI)',
        meta: 'FLUTTER · BACKTRACKING ALGORITHM',
        description:
            'Cross-platform Flutter application powered by a BackTracking MinMax algorithm, supporting both single-player vs AI and two-player modes.',
        technologies: ['Flutter', 'Dart', 'MinMax Algorithm', 'Firebase'],
        url: 'https://github.com/iamsouviki/tictactoe_game',
    },
    {
        index: '04',
        name: 'ShrinkPress',
        meta: 'TYPESCRIPT · OPEN SOURCE',
        description:
            'TypeScript compression & media optimization web utility built for fast, client-friendly asset shrinking.',
        technologies: ['TypeScript', 'Web', 'Open Source'],
        url: 'https://github.com/iamsouviki/shrinkpress',
    },
];

export const EXPERIENCES = [
    {
        index: '01',
        role: 'System Engineer',
        company: 'Tata Consultancy Services (TCS)',
        period: 'OCT 2023 – PRESENT · KOLKATA / REMOTE',
        highlights: [
            'Architected and managed scalable Java Spring Boot microservices and MySQL backends for a major US retail client’s mobile platform serving thousands of daily active users.',
            'Optimized order processing, database queries, and inventory workflows — cutting processing latency by 40%.',
            'Customized the TCS Omnistore omnichannel backend using Spring Microservices for Michaels Stores.',
            'Built a multi-tenant GenAI incident-automation platform (FastAPI, Spring Boot, MCP, pgvector, Neo4j, Keycloak) with Hybrid RAG, cross-encoder reranking, GLiNER PII protection, and strict grounding controls.',
            'Engineered PowerShell IT automation scripts for scheduled batch processing and store item updates, reducing manual operational effort by 60%.',
        ],
    },
    {
        index: '02',
        role: 'Assistant System Engineer',
        company: 'Tata Consultancy Services (TCS)',
        period: 'OCT 2022 – SEP 2023 · REMOTE',
        highlights: [
            'Developed a high-performance enterprise file management application using Spring Boot, improving internal operational efficiency by 50%.',
            'Implemented and tuned Apache Solr enterprise search integration, reducing query response time by 35% across high-volume datasets.',
            'Resolved critical production incidents on Salesforce Commerce Cloud (SFCC) storefronts, keeping navigation and checkout reliable.',
        ],
    },
    {
        index: '03',
        role: 'Assistant System Engineer – Trainee',
        company: 'Tata Consultancy Services (TCS)',
        period: 'OCT 2021 – SEP 2022 · REMOTE',
        highlights: [
            'Built responsive, WCAG 2.1 compliant web components using Next.js and Chakra UI for a major US retail client’s e-commerce platform.',
            'Delivered iterative application enhancements in Agile sprints adhering to enterprise code quality and security standards.',
        ],
    },
    {
        index: '04',
        role: 'Software Developer',
        company: 'Qworkz Technology Solutions',
        period: 'JUL 2021 – SEP 2021 · KOLKATA',
        highlights: [
            'Contributed to full-stack web application development using Java and modern web frameworks, shipping production features alongside senior engineers.',
        ],
    },
];

export const EDUCATION = [
    {
        index: '01',
        degree: 'Bachelor of Technology (B.Tech) in Computer Science & Engineering',
        institution: 'Saroj Mohan Institute of Technology · Kolkata, India',
        period: 'AUG 2017 – AUG 2021',
        score: '8.22 CGPA',
    },
    {
        index: '02',
        degree: 'Higher Secondary (12th Grade)',
        institution: 'Katwa Bharati Bhaban',
        period: 'COMPLETED 2017',
        score: '73.6%',
    },
    {
        index: '03',
        degree: 'Secondary (10th Grade)',
        institution: 'Purulia Mahendra Vidyapith',
        period: 'COMPLETED 2015',
        score: '85.71%',
    },
];

export const CERTIFICATIONS = [
    {
        index: '01',
        name: 'Claude Certified Developer – Foundations (CCDV-F)',
        issuer: 'Anthropic',
        credentialUrl: 'https://www.credly.com/badges/68ea904b-bd89-4395-b996-664d883faba6',
    },
    {
        index: '02',
        name: 'Google Cloud Certified – Generative AI Leader',
        issuer: 'Google Cloud',
        credentialUrl: 'https://www.credly.com/badges/1752e0b7-85a2-4a4b-bc4f-f33162dd6529',
    },
];

export const ROUTES = {
    splash: '/splash',
    home: '/',
};
