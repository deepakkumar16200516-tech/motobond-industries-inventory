# AI Tools & Prompt Engineering Documentation — Motobond Industries

## 1. AI Tools Utilized
- **Gemini (Task Mode Agent)**: Used for full-stack architecture design, Mongoose schema modeling, Express REST API implementation, deterministic 205-product database seeding, React + Tailwind CSS UI development, and SEO asset generation.

## 2. Prompt & Workflow Strategy
1. **PRD Decomposition & Schema Design**:
   - *Prompt Focus*: Translate Motobond Industries' roll-level cutting workflow (partial roll retention, unique Roll IDs, damaged roll exclusion, and multi-vendor sourcing) into normalized MongoDB/Mongoose schemas (`Product`, `Roll`, `Vendor`, `Transaction`, `Enquiry`).
2. **Backend API & Atomic Validation**:
   - *Prompt Focus*: Build Express controllers enforcing strict server-side checks so employees cannot cut beyond a roll's `remainingLengthM`, while automatically transitioning `0m` rolls to `depleted` and retaining partial rolls as `available`.
3. **205-Product Deterministic Seeding**:
   - *Prompt Focus*: Generate 205 realistic automotive adhesive tape SKUs across 8 industrial categories with 10 qualified vendors, partial rolls, damaged sample rolls, and 7-day transaction history for immediate dashboard evaluation.
4. **B2B UI/UX & SEO Optimization**:
   - *Prompt Focus*: Design a clean B2B interface with separate direct-access entry points for the Company Landing Page (`/`), Employee Portal (`/employee`), and Admin Portal (`/admin`), paired with Recharts analytics, `sitemap.xml`, `robots.txt`, Open Graph tags, JSON-LD structured data, and GA4/Search Console integration.
