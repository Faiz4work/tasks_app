const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType,
  ShadingType, TableOfContents, PageNumber, Header, Footer,
  ExternalHyperlink, PageBreak, VerticalAlign,
} = require("docx");

const CONTENT_W = 9360; // US Letter, 1" margins
const ACCENT = "4338CA";
const HEADER_FILL = "E7EEF7";

// ---- helpers --------------------------------------------------------------
const border = { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" };
const borders = { top: border, bottom: border, left: border, right: border };

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 276 },
    children: [new TextRun({ text, ...opts })],
  });
}

function runs(children, spacingAfter = 120) {
  return new Paragraph({ spacing: { after: spacingAfter, line: 276 }, children });
}

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(text)] });
}

function bullet(text, level = 0) {
  return new Paragraph({
    numbering: { reference: "bullets", level },
    spacing: { after: 60, line: 276 },
    children: typeof text === "string" ? [new TextRun(text)] : text,
  });
}

function cell(content, { width, fill, bold, align } = {}) {
  const kids = (Array.isArray(content) ? content : [content]).map((c) =>
    typeof c === "string"
      ? new Paragraph({
          alignment: align,
          children: [new TextRun({ text: c, bold })],
        })
      : c
  );
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    shading: fill ? { fill, type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: kids,
  });
}

function table(colWidths, headerCells, dataRows) {
  const rows = [];
  rows.push(
    new TableRow({
      tableHeader: true,
      children: headerCells.map((t, i) =>
        cell(t, { width: colWidths[i], fill: HEADER_FILL, bold: true })
      ),
    })
  );
  for (const r of dataRows) {
    rows.push(
      new TableRow({
        children: r.map((t, i) => cell(t, { width: colWidths[i] })),
      })
    );
  }
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: colWidths,
    rows,
  });
}

function spacer() {
  return new Paragraph({ spacing: { after: 80 }, children: [] });
}

// ---- document content -----------------------------------------------------
const children = [];

// Title block
children.push(
  new Paragraph({
    spacing: { before: 1200, after: 80 },
    children: [new TextRun({ text: "Code Review & Architecture", bold: true, size: 52, color: ACCENT })],
  }),
  new Paragraph({
    spacing: { after: 240 },
    children: [new TextRun({ text: "Tasks App — Full-Stack Task Manager", size: 30, color: "555555" })],
  }),
  runs([new TextRun({ text: "Prepared by: ", bold: true }), new TextRun("Faiz Ahmed")], 40),
  runs([new TextRun({ text: "Date: ", bold: true }), new TextRun("June 2026")], 40),
  runs([
    new TextRun({ text: "Repository: ", bold: true }),
    new ExternalHyperlink({ children: [new TextRun({ text: "github.com/Faiz4work/tasks_app", style: "Hyperlink" })], link: "https://github.com/Faiz4work/tasks_app" }),
  ], 40),
  runs([
    new TextRun({ text: "Live application: ", bold: true }),
    new ExternalHyperlink({ children: [new TextRun({ text: "tasks-app-drab.vercel.app", style: "Hyperlink" })], link: "https://tasks-app-drab.vercel.app/" }),
  ], 240),
  new Paragraph({
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ACCENT, space: 1 } },
    children: [],
  }),
  new Paragraph({ children: [new PageBreak()] })
);

// TOC
children.push(
  h1("Table of Contents"),
  new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-2" }),
  new Paragraph({ children: [new PageBreak()] })
);

// 1. Overview
children.push(h1("1. Project Overview"));
children.push(p(
  "Tasks App is a full-stack task management application. Authenticated users can create, organise and track personal to-do items, and view a live weather page for any location. The product is delivered as a single web application that bundles a React single-page application (SPA) front end and a Django REST Framework (DRF) back end behind one origin."
));
children.push(p("Core capabilities:", { bold: true }));
children.push(
  bullet("User accounts with token-based authentication; each user sees only their own tasks."),
  bullet("Full task CRUD: create, inline edit (title, priority, due date), complete/uncomplete, and delete with a confirmation dialog."),
  bullet("Priority levels (Low / Medium / High), optional due dates with an overdue indicator."),
  bullet("Text search plus filtering by status and priority."),
  bullet("A Weather page with current conditions, an hourly (daily) view, a 7-day (weekly) view, city search, preset cities, geolocation, and an interactive map."),
  bullet("Responsive dark UI with a sidebar navigation shell.")
);

// 2. Architecture
children.push(h1("2. System Architecture"));

children.push(h2("2.1 High-Level Overview"));
children.push(p(
  "The application follows a decoupled client–server design that is deployed as one unit on Vercel. The React SPA is compiled to static assets and served from the same domain as the Django API, which runs as a Python serverless function. Because both halves share an origin in production, the browser calls the API with relative paths (“/api/…”) and no cross-origin (CORS) configuration is required at run time."
));
children.push(p(
  "Persistent data lives in a managed PostgreSQL database (Neon) in production, while local development falls back to SQLite automatically when no database URL is provided — giving a zero-configuration developer experience."
));

children.push(h2("2.2 Technology Stack"));
children.push(table(
  [2600, 6760],
  ["Layer", "Technology"],
  [
    ["Front end", "React 18, Vite 5, plain CSS (dark theme via CSS variables)"],
    ["Map / Weather", "Leaflet + OpenStreetMap tiles; Open-Meteo forecast & geocoding APIs (no API key)"],
    ["Back end", "Python 3.12, Django 5, Django REST Framework, Token authentication"],
    ["Database", "Neon PostgreSQL (production) · SQLite (local), via dj-database-url"],
    ["Static serving", "WhiteNoise (compressed, non-manifest storage)"],
    ["Hosting", "Vercel — @vercel/python (API) + @vercel/static-build (SPA)"],
    ["Config", "Environment variables (12-factor); python-dotenv for local .env loading"],
  ]
));

children.push(h2("2.3 Request & Routing Flow"));
children.push(p(
  "Routing is defined declaratively in vercel.json. Incoming requests are matched in order and dispatched to either the Python function or the static SPA output:"
));
children.push(
  bullet("/api/*, /admin/*, /static/*  →  Django serverless function (api/index.py exposes the WSGI app)."),
  bullet("/assets/* and any path with a file extension  →  the compiled SPA assets (served from the static build output directory)."),
  bullet("All other paths  →  index.html, so client-side rendering and page refreshes resolve correctly.")
);
children.push(p(
  "A typical authenticated data request flows: React component → fetch wrapper (api.js) attaches the “Authorization: Token …” header → Vercel routes /api/… to Django → DRF authenticates the token, applies per-user filtering, and returns JSON."
));

children.push(h2("2.4 Data Model"));
children.push(p(
  "The domain is intentionally small. A Task belongs to exactly one User (Django’s built-in auth user) through a foreign key with cascade delete, ensuring strict ownership."
));
children.push(table(
  [2600, 2400, 4360],
  ["Field", "Type", "Notes"],
  [
    ["user", "ForeignKey(User)", "Owner; on_delete=CASCADE; related_name “tasks”"],
    ["title", "CharField(255)", "Required"],
    ["description", "TextField", "Optional"],
    ["completed", "BooleanField", "Default False"],
    ["priority", "CharField (choices)", "TextChoices enum: low / medium / high (default medium)"],
    ["due_date", "DateField", "Nullable / optional"],
    ["created_at", "DateTimeField", "auto_now_add"],
    ["updated_at", "DateTimeField", "auto_now"],
  ]
));
children.push(p(
  "Default ordering is by completion then most-recent creation ([“completed”, “-created_at”]), so active tasks surface first."
));

children.push(h2("2.5 Authentication & Authorisation"));
children.push(
  bullet("Registration validates the password with Django’s validators and enforces case-insensitive username uniqueness, then issues a DRF auth token."),
  bullet("Login authenticates credentials and returns the token; the SPA stores it in localStorage and sends it on every request."),
  bullet("Authorisation is enforced server-side: the task view set restricts every query to Task.objects.filter(user=request.user), and assigns the owner on create. A user can never read or mutate another user’s tasks."),
  bullet("All task endpoints require authentication (DRF default permission IsAuthenticated); only register and login are public.")
);

children.push(h2("2.6 Front-End Architecture"));
children.push(p(
  "The SPA is organised into focused, single-responsibility components. App handles authentication state and the layout shell; navigation between the Tasks and Weather pages is done with lightweight local state rather than a router (appropriate for two pages)."
));
children.push(
  bullet("App.jsx — auth gating, sidebar shell, and page switching."),
  bullet("Sidebar.jsx — navigation links (Tasks / Weather) and logout."),
  bullet("TasksPage.jsx — task state, data loading (debounced on filter/search change), and CRUD handlers."),
  bullet("TaskForm.jsx, TaskItem.jsx, ConfirmDialog.jsx — task creation, inline editing, and delete confirmation."),
  bullet("WeatherPage.jsx, weatherApi.js, WeatherMap.jsx — weather UI, Open-Meteo client, and the Leaflet map."),
  bullet("api.js — a thin fetch wrapper that centralises the base path, JSON handling, auth header, and error normalisation.")
);
children.push(p(
  "The Weather page calls Open-Meteo directly from the browser (the service is free, key-less, and CORS-enabled), so the feature requires no back-end changes or additional secrets."
));

children.push(h2("2.7 Deployment & Environments"));
children.push(
  bullet("Two Vercel builds from one repository: the Django function and the Vite static build, wired together by vercel.json."),
  bullet("Configuration via environment variables: DATABASE_URL (Neon), DJANGO_SECRET_KEY, and DJANGO_DEBUG. Locally, a gitignored backend/.env supplies these and an empty DATABASE_URL falls back to SQLite."),
  bullet("Database connection reuse is enabled (conn_max_age=600) and SSL is required when a remote DATABASE_URL is present — both sensible for serverless + Neon."),
  bullet("Migrations are applied manually from a developer machine against Neon, since serverless functions do not run them automatically.")
);

// 3. Code Review
children.push(new Paragraph({ children: [new PageBreak()] }));
children.push(h1("3. Code Review"));

children.push(h2("3.1 Strengths"));
children.push(
  bullet("Clean, idiomatic separation of concerns. Models, serializers, views and URLs are split conventionally; the code reads like standard, maintainable Django/DRF."),
  bullet("Security-conscious data access. Per-user scoping is enforced at the queryset level rather than relying on object-level checks scattered through the code, which is the right default."),
  bullet("Sensible use of framework features. TextChoices for priority, read-only serializer fields, password validation, and validation of the priority query parameter against allowed choices."),
  bullet("Thoughtful UX. Debounced search/filtering, inline editing, a delete confirmation dialog, overdue indicators, and a responsive sidebar layout."),
  bullet("Good operational defaults. 12-factor configuration, SQLite fallback for friction-free local setup, single-origin production deployment, and connection pooling tuned for serverless."),
  bullet("Pragmatic third-party choices. Key-less Open-Meteo and OpenStreetMap keep the weather feature self-contained, with no secrets to manage or rotate.")
);

children.push(h2("3.2 Recommendations"));
children.push(p("The following are opportunities to harden and scale the application. None are blocking for the current scope; severity reflects impact if the app grows or is exposed to untrusted traffic."));

children.push(p("Security", { bold: true, size: 26 }));
children.push(
  bullet("ALLOWED_HOSTS is currently “*”. Restrict it to the known deployment domain(s) to mitigate host-header attacks. (High)"),
  bullet("The SECRET_KEY has an insecure development fallback. In production the key is supplied via an environment variable, but the code should fail fast (or omit the fallback) when it is unset to prevent accidentally shipping the default. (High)"),
  bullet("Add rate limiting / throttling to the register and login endpoints (DRF throttle classes) to slow brute-force and credential-stuffing attempts. (Medium)"),
  bullet("Tokens are stored in localStorage, which is readable by any script and therefore exposed if an XSS flaw is ever introduced. For higher assurance, consider httpOnly cookie sessions; at minimum, keep the front end free of XSS sinks. (Medium)"),
  bullet("Continue to keep credentials out of source control (the .env is correctly gitignored) and rotate any secret that is ever exposed. (Low)")
);

children.push(p("Back end", { bold: true, size: 26 }));
children.push(
  bullet("There is no automated test suite. Adding tests for permissions (cross-user isolation), CRUD behaviour, filtering, and auth would protect against regressions and is typically expected for production code. (Medium)"),
  bullet("Enable pagination on the task list endpoint; today an unbounded list is returned, which will not scale with large task counts. (Medium)"),
  bullet("Add database indexes for common access patterns (e.g., on user + completed, and priority) to keep filtered queries fast as data grows. (Low)"),
  bullet("Minor: move the local “from django.db.models import Q” import to module scope, and consider returning HTTP 401 (rather than 400) for invalid login credentials. (Low)")
);

children.push(p("Front end", { bold: true, size: 26 }));
children.push(
  bullet("On load, the app infers a logged-in state purely from token presence and shows a placeholder username. Calling the existing /api/auth/me endpoint would validate the token and display the real username. (Medium)"),
  bullet("Code-split the Weather page (and Leaflet) with React.lazy so the map library is not part of the initial bundle for users who only manage tasks. (Low)"),
  bullet("If more pages are added, adopt a router (e.g., react-router) for URL-addressable pages, deep links, and browser history. (Low)")
);

children.push(p("DevOps & Tooling", { bold: true, size: 26 }));
children.push(
  bullet("Introduce a CI pipeline (lint, test, build) on pull requests to enforce quality gates. (Medium)"),
  bullet("Automate or document the migration step in the deploy process so schema changes are not forgotten after a deploy. (Low)"),
  bullet("vercel.json uses the legacy version-2 builds/routes format. It works correctly, but Vercel now recommends framework presets with rewrites; modernising would simplify the config. (Low)")
);

children.push(h2("3.3 Prioritised Summary"));
children.push(table(
  [1300, 2200, 5860],
  ["Priority", "Area", "Recommendation"],
  [
    ["High", "Security", "Restrict ALLOWED_HOSTS to the deployment domain(s)."],
    ["High", "Security", "Remove the insecure SECRET_KEY fallback; fail fast if unset in production."],
    ["Medium", "Testing", "Add an automated test suite (permissions, CRUD, auth, filtering)."],
    ["Medium", "Back end", "Enable API pagination on the task list."],
    ["Medium", "Security", "Throttle the login and register endpoints."],
    ["Medium", "Front end", "Validate the token on load via /api/auth/me and show the real username."],
    ["Medium", "DevOps", "Add a CI pipeline for lint/test/build."],
    ["Low", "Back end", "Add DB indexes for common filters; minor view cleanups."],
    ["Low", "Front end", "Code-split the Weather page / Leaflet; consider a router."],
    ["Low", "DevOps", "Automate migrations; consider modernising vercel.json."],
  ]
));

// 4. Conclusion
children.push(h1("4. Conclusion"));
children.push(p(
  "The application is well structured and demonstrates sound full-stack fundamentals: a clean DRF API with correct per-user authorisation, a tidy and user-friendly React front end, and a pragmatic single-origin deployment with sensible configuration management. The codebase is readable and easy to extend."
));
children.push(p(
  "The recommendations above are primarily about production hardening and scale — tightening host and secret configuration, adding automated tests and CI, enabling pagination, and a few front-end refinements. Addressing the high-priority security items first would bring the project to a solid production-ready baseline."
));

// ---- build ----------------------------------------------------------------
const doc = new Document({
  styles: {
    default: { document: { run: { font: "Arial", size: 22 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, font: "Arial", color: ACCENT },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 25, bold: true, font: "Arial", color: "1F2937" },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [
      { reference: "bullets",
        levels: [
          { level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 540, hanging: 280 } } } },
          { level: 1, format: LevelFormat.BULLET, text: "◦", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 1080, hanging: 280 } } } },
        ] },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
      },
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Tasks App — Code Review & Architecture   |   Page ", size: 18, color: "888888" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888" }),
          ],
        })],
      }),
    },
    children,
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  const out = "E:/tasks_app/Tasks_App_Code_Review_and_Architecture.docx";
  fs.writeFileSync(out, buffer);
  console.log("Wrote " + out + " (" + buffer.length + " bytes)");
});
