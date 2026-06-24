const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat,
  HeadingLevel, BorderStyle, PageNumber, Footer,
} = require("docx");

const ACCENT = "4338CA";

function p(text) {
  return new Paragraph({
    spacing: { after: 120, line: 276 },
    children: [new TextRun(text)],
  });
}
function lead(text) {
  return new Paragraph({
    spacing: { after: 120, line: 276 },
    children: [new TextRun({ text, italics: true, color: "555555" })],
  });
}
function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
}
function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bul", level: 0 },
    spacing: { after: 60, line: 276 },
    children: [new TextRun(text)],
  });
}
function num(text) {
  return new Paragraph({
    numbering: { reference: "nums", level: 0 },
    spacing: { after: 60, line: 276 },
    children: [new TextRun(text)],
  });
}

const children = [];

// --- Instruction-check code at the very top ---
children.push(
  new Paragraph({
    spacing: { before: 200, after: 60 },
    children: [new TextRun({ text: "IQT-FSD-2026", bold: true, size: 36, color: ACCENT })],
  }),
  new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT, space: 1 } },
    spacing: { after: 200 },
    children: [],
  }),
  new Paragraph({
    spacing: { after: 240 },
    children: [new TextRun({ text: "Technical Questions — Written Responses", bold: true, size: 30 })],
  })
);

// --- Q1 ---
children.push(h1("1. What steps would you take to secure a web application?"));
children.push(p("Securing a web application requires defense in depth across the whole stack:"));
children.push(
  num("Transport security: enforce HTTPS/TLS everywhere, enable HSTS, and redirect HTTP to HTTPS."),
  num("Authentication & authorization: hash passwords with bcrypt/argon2, support MFA, use short-lived tokens or secure httpOnly cookies, and enforce authorization checks server-side on every request (never trust the client)."),
  num("Input validation & output encoding: validate and sanitize all input, use parameterized queries or an ORM to prevent SQL injection, and encode output to prevent XSS."),
  num("CSRF protection: anti-CSRF tokens or SameSite cookies for state-changing requests."),
  num("Secrets management: keep keys and credentials in environment variables or a secrets manager, never in source control, and rotate them regularly."),
  num("Security headers: Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, and Referrer-Policy."),
  num("Rate limiting and throttling on authentication and sensitive endpoints to slow brute-force and abuse."),
  num("Least privilege for database accounts and cloud IAM roles."),
  num("Dependency hygiene: keep libraries patched and scan for known vulnerabilities."),
  num("Logging and monitoring: audit logs and alerting on anomalies, with no sensitive data in logs."),
  num("Regular security testing: automated tests, code review, and periodic penetration testing.")
);

// --- Q2 ---
children.push(h1("2. How would you improve the performance of a slow React application?"));
children.push(p("First measure, do not guess: use the React DevTools Profiler and browser performance tools to find the real bottleneck. Then apply targeted fixes:"));
children.push(
  bullet("Eliminate unnecessary re-renders: memoize expensive components with React.memo and stabilize values with useMemo and useCallback; use correct, stable list keys."),
  bullet("Manage state scope: keep state local and avoid placing frequently-changing values in a wide Context that re-renders many consumers."),
  bullet("Code-split and lazy-load: use React.lazy and Suspense with route-based splitting so the initial bundle is small, and defer heavy libraries."),
  bullet("Virtualize long lists with react-window or react-virtualized to render only visible rows."),
  bullet("Optimize the bundle: tree-shaking, analyze with source-map-explorer, remove unused dependencies, and always test the production build (development mode is slower)."),
  bullet("Debounce or throttle expensive handlers such as search, scroll, and resize."),
  bullet("Optimize data fetching: cache with React Query or SWR, paginate, avoid request waterfalls, and prefetch where useful."),
  bullet("Optimize assets: compress and lazy-load images, use modern formats, and serve via a CDN."),
  bullet("Consider SSR, streaming, or static generation (e.g., Next.js) for a faster first paint.")
);
children.push(p("Finally, re-profile to confirm each change actually improved performance."));

// --- Q3 ---
children.push(h1("3. Explain the difference between SQL and NoSQL databases and when you would use each."));
children.push(p("SQL (relational) databases such as PostgreSQL and MySQL store data in tables with a fixed schema and explicit relationships. They support ACID transactions, joins, and a powerful query language, giving strong consistency and data integrity, and they scale primarily vertically (plus read replicas)."));
children.push(p("NoSQL databases come in several models: document (MongoDB), key-value (Redis, DynamoDB), wide-column (Cassandra), and graph (Neo4j). They typically use flexible or schema-less structures, scale horizontally across nodes, and often favor availability and performance with eventual consistency."));
children.push(p("Key differences:"));
children.push(
  bullet("Schema: rigid and predefined (SQL) vs flexible and dynamic (NoSQL)."),
  bullet("Consistency: strong ACID (SQL) vs often eventual/BASE (NoSQL)."),
  bullet("Relationships: joins (SQL) vs denormalized or embedded data (NoSQL)."),
  bullet("Scaling: vertical (SQL) vs horizontal (NoSQL).")
);
children.push(p("Use SQL for structured, relational data with complex queries and transactional integrity, such as financial systems, e-commerce orders, or anything where correctness and relationships matter. Use NoSQL for large-scale, high-velocity, or variable/unstructured data and specific access patterns, such as real-time analytics, IoT, caching (key-value), catalogs (document), or social graphs (graph). In practice many systems are polyglot, using SQL as the source of truth and NoSQL such as Redis for caching or specialized workloads."));

// --- Q4 ---
children.push(h1("4. How would you deploy a full-stack application to AWS, Azure, or Google Cloud?"));
children.push(lead("Approach shown for AWS, with Azure and GCP equivalents noted."));
children.push(
  num("Frontend (React build): host the static output on object storage behind a CDN -- AWS S3 + CloudFront (Azure: Static Web Apps or Blob + CDN; GCP: Cloud Storage + Cloud CDN). Add HTTPS via ACM and a custom domain in Route 53."),
  num("Backend (API): containerize with Docker and run on a managed service -- AWS ECS Fargate or App Runner, or Lambda + API Gateway for serverless (Azure: App Service, Container Apps, or Functions; GCP: Cloud Run or Cloud Functions). These scale automatically."),
  num("Database: use a managed database -- AWS RDS/Aurora for PostgreSQL (Azure: Azure Database for PostgreSQL; GCP: Cloud SQL), placed in private subnets accessible only from the backend."),
  num("Configuration & secrets: store credentials in AWS Secrets Manager or Parameter Store (Azure Key Vault; GCP Secret Manager) and inject them as environment variables, never baked into the image."),
  num("Networking & security: put the backend and database in a VPC with security groups, least-privilege IAM roles, TLS everywhere, and a WAF on the CDN or load balancer."),
  num("CI/CD: automate with GitHub Actions or CodePipeline -- build, test, push the image to ECR, deploy, then sync the frontend to S3 and invalidate the CloudFront cache."),
  num("Observability & scaling: use CloudWatch (Azure Monitor; GCP Cloud Logging) for logs, metrics, and alerts, with autoscaling and health checks configured."),
  num("Migrations: run database migrations as a dedicated release step in the pipeline.")
);

const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, font: "Arial", color: ACCENT },
        paragraph: { spacing: { before: 280, after: 140 }, outlineLevel: 0 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 280 } } } }] },
      { reference: "nums", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 280 } } } }] },
    ],
  },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    footers: {
      default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
        new TextRun({ text: "IQT-FSD-2026   |   Page ", size: 18, color: "888888" }),
        new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" }),
      ] })] }),
    },
    children,
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  const out = "E:/tasks_app/IQT-FSD-2026_Technical_Responses.docx";
  fs.writeFileSync(out, buffer);
  console.log("Wrote " + out + " (" + buffer.length + " bytes)");
});
