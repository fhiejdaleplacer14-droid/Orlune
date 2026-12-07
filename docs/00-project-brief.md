# ORLUNE — Complete Website Development Brief

> Source-of-truth requirements document. Do not edit casually: changes to scope must be recorded in `docs/decisions/`.

## 1. Project Overview

**Project Name:** ORLUNE
**Project Type:** Affiliate Marketing & Product Discovery Platform
**Brand Identity:** Modern, minimalist, premium, editorial
**Tagline:** Discover More. Choose Better.

### Project Vision

Build ORLUNE, a premium product discovery and editorial blogging platform where visitors can discover products, explore curated collections, read detailed reviews, and access useful shopping guides.

The platform will generate revenue through affiliate marketing partnerships, initially targeting Amazon and potentially supporting other affiliate marketplaces in the future.

ORLUNE is not a traditional ecommerce store.

It will not process customer payments, manage product inventory, or handle deliveries. Instead, it helps visitors make informed purchasing decisions and redirects them to external marketplaces through affiliate links.

### Core Objectives

1. Build a professional and recognizable international brand.
2. Create a visually appealing and responsive product discovery website.
3. Publish SEO-friendly articles, reviews, and buying guides.
4. Integrate affiliate product recommendations.
5. Generate organic traffic through Pinterest and search engines.
6. Track website visits and affiliate link clicks.
7. Provide a secure administrative dashboard for content management.
8. Maintain low operating costs using free tiers and efficient infrastructure.

---

## 2. Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React Icons

### Backend
- Laravel
- PHP
- REST API architecture
- Laravel validation and middleware
- Laravel authentication for administrators

### Database
- PostgreSQL
- Laravel Eloquent ORM
- Database migrations and seeders

### Media Management
- Cloudinary
- Image optimization
- Responsive image delivery
- Secure image uploads

### Development Environment
- Docker
- Docker Compose
- Git and GitHub
- Environment variables

### Deployment
- Next.js-compatible hosting
- Laravel-compatible hosting
- Managed PostgreSQL
- Cloudinary media delivery
- Custom domain when available

**IMPORTANT:**
Use PostgreSQL as the primary database. Do not introduce Firebase, MongoDB, or another database without an explicit architectural reason.

Do not introduce unnecessary microservices.

Keep the backend modular and maintainable.

---

## 3. Brand Identity and Design Direction

### Brand Name

ORLUNE

### Brand Personality

- Elegant
- Modern
- Minimalist
- Trustworthy
- Editorial
- Sophisticated
- Approachable

ORLUNE should feel like a premium digital lifestyle and product discovery publication.

Avoid generic ecommerce templates, excessive rounded cards, unnecessary gradients, oversized animations, and cluttered layouts.

### Visual Direction

Use a sophisticated editorial design system.

Suggested color palette:

| Role | Name | Hex |
|---|---|---|
| Primary background | Warm ivory | `#F7F5F0` |
| Secondary background | Soft beige | `#EEEAE2` |
| Primary text | Charcoal | `#252725` |
| Secondary text | Muted gray | `#777872` |
| Accent | Muted olive | `#777E68` |
| Borders | Soft neutral gray | `#E5E1D9` |
| White | White | `#FFFFFF` |

### Typography

Use a combination of:

- Elegant serif typography for editorial headings.
- Clean sans-serif typography for navigation, descriptions, and interface elements.

Suggested fonts:
- DM Sans
- Inter
- Cormorant Garamond
- Playfair Display

Use typography consistently.

### Logo

Create a minimalist ORLUNE wordmark.

Requirements:
- Elegant letter spacing.
- Clean typography.
- No complicated symbols.
- Must work on light and dark backgrounds.
- Must remain recognizable at small sizes.

Do not use emojis as icons.

Use Lucide icons where appropriate.

### UI/UX Requirements

- Responsive desktop, tablet, and mobile layouts.
- Consistent spacing and typography.
- Accessible contrast.
- Clear navigation.
- Subtle transitions.
- Functional buttons and links.
- Proper loading states.
- Empty states and error states.
- Skeleton loading where useful.
- No unnecessary animations.

The website must look professionally designed, not like a default AI-generated template.

---

## 4. Website Structure

The platform must have two main environments.

### A. PUBLIC WEBSITE

No customer registration or login should be required.

#### 1. Homepage

Purpose: Introduce ORLUNE and encourage product discovery.

Sections:

- Main navigation.
- Hero section.
- Featured editorial content.
- Featured product collections.
- Trending discoveries.
- Latest articles.
- Popular product recommendations.
- Newsletter section (optional, only when an email service is configured).
- Footer.

The homepage should communicate the brand identity immediately.

Avoid turning the homepage into an overcrowded product catalog.

#### 2. Explore Page

Purpose: Allow visitors to browse products.

Features:

- Product grid.
- Search functionality.
- Category filtering.
- Brand filtering.
- Price filtering when reliable price information exists.
- Sorting by newest and editorial popularity.
- Pagination.
- Product cards with images, names, and short descriptions.

#### 3. Product Details Page

Every product must have its own SEO-friendly URL.

Features:

- Product name.
- Product image gallery.
- Brand.
- Category.
- Product description.
- Important specifications.
- Editorial review.
- Pros and cons.
- Related products.
- Related articles.
- Affiliate purchase button.

The affiliate purchase button should clearly communicate that visitors will be redirected to an external marketplace.

Do not pretend ORLUNE sells or ships the product.

#### 4. Blog Page

Purpose: Publish useful editorial content.

Content types:

- Product reviews.
- Buying guides.
- Product comparisons.
- Shopping recommendations.
- Lifestyle articles.
- Product tutorials.

Features:

- Article categories.
- Search.
- Featured articles.
- Latest articles.
- Pagination.

#### 5. Article Details Page

Features:

- Article title.
- Author.
- Publication date.
- Cover image.
- Reading time.
- Table of contents.
- Article content.
- Embedded product recommendations.
- Related articles.
- Social sharing.
- Affiliate disclosures where applicable.

Use a clean editorial reading experience.

#### 6. Collections Page

Purpose: Group products into curated collections.

Examples:

- Everyday Essentials
- Minimalist Living
- Student Favorites
- Style Discoveries
- Budget-Friendly Finds

Features:

- Collection cover.
- Collection description.
- Product listings.
- Related collections.

#### 7. About Page

Explain ORLUNE's identity, purpose, editorial approach, and commitment to helpful product recommendations.

#### 8. Contact Page

Include a contact form with proper validation and spam protection.

Do not expose private administrative email addresses.

#### 9. Legal Pages

Create:

- Privacy Policy.
- Terms and Conditions.
- Affiliate Disclosure.
- Cookie and tracking information where applicable.

Include a clear Amazon Associates disclosure when participating in that program:

> "As an Amazon Associate I earn from qualifying purchases."

Also provide clear disclosures near affiliate recommendations.

---

## 5. Administrative Dashboard

Only authorized administrators can access the dashboard.

Customers do not need accounts.

Create a separate administrative layout with its own navigation.

### 1. Dashboard Overview

Display:

- Total published products.
- Total articles.
- Total categories.
- Total affiliate clicks.
- Most clicked products.
- Recently published articles.
- Recent administrative activity.

Do not display fabricated analytics.

Use actual database records.

### 2. Product Management

Administrators should be able to:

- Create products.
- Edit products.
- Archive products.
- Publish and unpublish products.
- Assign categories.
- Assign brands.
- Upload product images.
- Manage image galleries.
- Add product descriptions.
- Add specifications.
- Add pros and cons.
- Manage affiliate links.
- Configure SEO metadata.

### 3. Category Management

Features:

- Create categories.
- Edit categories.
- Delete categories when safe.
- Assign category descriptions.
- Configure category images.
- Configure category slugs.

Prevent deletion when it would break existing product relationships unless reassignment is completed.

### 4. Brand Management

Features:

- Create brands.
- Edit brand details.
- Upload brand logos.
- Assign products to brands.

### 5. Article Management

Create a content management interface.

Features:

- Article editor.
- Title and slug.
- Rich text content.
- Featured image.
- Article categories.
- Tags.
- Product recommendations.
- SEO title.
- Meta description.
- Draft status.
- Published status.
- Scheduled publishing.
- Preview before publication.

The editor should be comfortable for writing long-form articles.

### 6. Collection Management

Administrators should be able to:

- Create collections.
- Edit collection details.
- Upload collection covers.
- Add and remove products.
- Rearrange product order.
- Publish and unpublish collections.

### 7. Affiliate Management

Support multiple affiliate marketplaces.

Administrators should be able to:

- Register affiliate merchants.
- Configure affiliate programs.
- Create product-specific affiliate links.
- Edit destination URLs.
- Disable outdated links.
- Associate products with multiple affiliate destinations.

Do not automatically scrape marketplaces.

### 8. Media Library

Integrate Cloudinary.

Features:

- Upload images.
- Preview uploaded images.
- Replace images.
- Delete unused images.
- Store Cloudinary public IDs.
- Store secure image URLs.
- Associate media with products, articles, categories, and collections.

Avoid storing binary image files directly in PostgreSQL.

### 9. Analytics

Display:

- Total page views.
- Product page views.
- Affiliate outbound clicks.
- Most viewed products.
- Most clicked products.
- Article performance.
- Traffic sources where available.

Allow filtering by date range.

Do not claim that an outbound click equals a completed purchase.

Actual commission and conversion information must come from the affiliate program's reporting dashboard or an approved reporting integration.

### 10. Website Settings

Manage:

- Website name.
- Logo.
- Favicon.
- Tagline.
- Contact details.
- Social links.
- Default SEO settings.
- Affiliate disclosures.
- Homepage featured content.

---

## 6. Database Architecture

Use PostgreSQL with proper relational design.

Create the following initial tables.

**users** — id, name, email, password, role, email_verified_at, created_at, updated_at

**categories** — id, name, slug, description, image_url, status, created_at, updated_at

**brands** — id, name, slug, description, logo_url, created_at, updated_at

**merchants** — id, name, slug, website_url, logo_url, status, created_at, updated_at

**affiliate_programs** — id, merchant_id, program_name, tracking_configuration, status, created_at, updated_at

**products** — id, category_id, brand_id, name, slug, description, specifications, pros, cons, status, published_at, created_at, updated_at

**product_images** — id, product_id, cloudinary_public_id, image_url, alt_text, display_order, created_at

**affiliate_links** — id, product_id, affiliate_program_id, destination_url, tracking_label, status, created_at, updated_at

**articles** — id, user_id, title, slug, excerpt, content, cover_image, meta_title, meta_description, status, published_at, created_at, updated_at

**article_products** — id, article_id, product_id, display_order

**collections** — id, name, slug, description, cover_image, status, created_at, updated_at

**collection_products** — id, collection_id, product_id, display_order

**tags** — id, name, slug

**article_tags** — id, article_id, tag_id

**affiliate_clicks** — id, product_id, affiliate_link_id, clicked_at, referrer, source, anonymous_session_id

**site_settings** — id, setting_key, setting_value, updated_at

### Important Database Requirements

- Use foreign keys.
- Add appropriate indexes.
- Add unique constraints for slugs and identifiers.
- Use appropriate cascading and restricted deletion rules.
- Use timestamps consistently.
- Use transactions for multi-table operations.
- Avoid unnecessary duplicated data.
- Use JSONB only for genuinely flexible attributes.
- Use PostgreSQL full-text search or an appropriate search strategy.
- Avoid storing passwords in plaintext.
- Use Laravel migrations for all schema changes.

The database design should be reviewed before migrations are generated.

---

## 7. API Architecture

Use RESTful API conventions.

### Public API

```
GET  /api/v1/home
GET  /api/v1/products
GET  /api/v1/products/{slug}
GET  /api/v1/categories
GET  /api/v1/categories/{slug}
GET  /api/v1/brands
GET  /api/v1/articles
GET  /api/v1/articles/{slug}
GET  /api/v1/collections
GET  /api/v1/collections/{slug}
POST /api/v1/affiliate-clicks
```

### Admin API

```
POST /api/v1/admin/login
POST /api/v1/admin/logout
GET  /api/v1/admin/dashboard
```

**Products**
```
GET    /api/v1/admin/products
POST   /api/v1/admin/products
GET    /api/v1/admin/products/{id}
PUT    /api/v1/admin/products/{id}
DELETE /api/v1/admin/products/{id}
```

**Articles**
```
GET    /api/v1/admin/articles
POST   /api/v1/admin/articles
PUT    /api/v1/admin/articles/{id}
DELETE /api/v1/admin/articles/{id}
```

**Categories**
```
GET    /api/v1/admin/categories
POST   /api/v1/admin/categories
PUT    /api/v1/admin/categories/{id}
DELETE /api/v1/admin/categories/{id}
```

Create corresponding endpoints for brands, collections, media, merchants, affiliate programs, and website settings.

### API Requirements

- Use consistent JSON response structures.
- Validate every incoming request.
- Apply pagination.
- Use appropriate HTTP status codes.
- Protect administrative endpoints.
- Apply rate limits.
- Never expose sensitive configuration.
- Never expose unpublished content through public endpoints.
- Use explicit resource serialization.
- Avoid returning unnecessary database fields.

---

## 8. Affiliate Tracking System

Implement an outbound click tracking system.

Expected flow:

1. Visitor opens a product page.
2. Visitor clicks an affiliate purchase button.
3. Frontend requests an outbound click event from Laravel.
4. Backend validates the product and active affiliate link.
5. Backend records the click.
6. Visitor is sent to the approved affiliate destination.

Use an appropriate redirect or client navigation approach that complies with the affiliate program's policies.

Do not disguise or misleadingly alter affiliate URLs.

Track useful information without collecting unnecessary personal data.

Do not store full IP addresses unless there is a documented legal and operational reason.

Prevent obvious automated click abuse.

Do not count admin preview clicks as genuine customer traffic.

---

## 9. Cloudinary Integration

Cloudinary will be the primary media storage and delivery service.

Requirements:

- Signed upload flow.
- Secure backend authorization.
- Image transformation.
- Automatic format optimization.
- Responsive image delivery.
- Image deletion when appropriate.
- Store public IDs in PostgreSQL.
- Use optimized thumbnails for product grids.
- Use larger images for product detail pages.
- Validate allowed image formats and file sizes.

Do not expose Cloudinary API secrets in frontend code.

Avoid duplicate image uploads when editing existing products.

---

## 10. Security Requirements

Security must be included throughout development.

Implement:

- Secure administrator authentication.
- Role-based authorization.
- Request validation.
- CSRF protection where applicable.
- Rate limiting.
- Secure session or token handling.
- SQL injection prevention.
- XSS prevention.
- Secure file upload validation.
- Environment-based secrets.
- HTTPS in production.
- Secure CORS configuration.
- Proper error handling.
- Database backups.
- Dependency updates.

Public users must not be able to:

- Create administrator accounts.
- Modify products.
- Publish articles.
- Access administrative analytics.
- Upload unrestricted files.
- Modify affiliate links.

Do not rely on hiding frontend buttons for security. Enforce authorization on the backend.

---

## 11. SEO and Pinterest Strategy

SEO is a core part of ORLUNE's business model.

Implement:

- Server-side rendering or static generation for public content.
- Unique page titles.
- Meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Twitter card metadata.
- XML sitemap.
- Robots.txt.
- Semantic HTML.
- Structured data where appropriate.
- Image alt text.
- SEO-friendly URLs.
- Internal linking.
- Breadcrumbs.

Support Pinterest content distribution.

Each article should be capable of being promoted through multiple distinct Pinterest Pins.

Create social sharing metadata and suitable featured images.

Do not use misleading titles or keyword stuffing.

---

## 12. Development Phases

**IMPORTANT:** Complete the project phase by phase.

Do not attempt to build everything in a single implementation.

Each phase must be reviewed, tested, and documented before moving forward.

### Phase 1 — Project Foundation

Objectives:

- Establish project architecture.
- Initialize Git repository.
- Configure Docker Compose.
- Initialize Next.js frontend.
- Initialize Laravel backend.
- Configure PostgreSQL.
- Configure environment variables.
- Establish frontend/backend communication.
- Configure API versioning.
- Establish project documentation.

Deliverables:

- Working local development environment.
- Running frontend.
- Running backend.
- Working database connection.
- Initial Git repository.
- Environment configuration example.
- Architecture documentation.

Acceptance criteria:

- All services start successfully.
- Frontend communicates with Laravel.
- Laravel connects to PostgreSQL.
- No secrets are committed to Git.
- Docker services can restart without data loss.

Do not proceed until the foundation works.

### Phase 2 — Database and Backend Foundation

Objectives:

- Review database relationships.
- Implement migrations.
- Create models.
- Establish relationships.
- Implement seeders.
- Implement request validation.
- Create API resources.
- Configure error handling.
- Configure logging.

Deliverables:

- Initial database schema.
- Working Eloquent relationships.
- Sample development data.
- Public API foundation.
- Backend documentation.

Acceptance criteria:

- Migrations run successfully.
- Relationships work correctly.
- Invalid data is rejected.
- Public APIs do not expose unpublished content.
- Database constraints work as intended.

### Phase 3 — Admin Authentication and Management

Objectives:

- Build administrator login.
- Implement protected admin routes.
- Implement authorization.
- Build product management.
- Build category management.
- Build brand management.
- Integrate Cloudinary.
- Build affiliate link management.

Deliverables:

- Secure admin login.
- Admin dashboard foundation.
- Product CRUD.
- Category CRUD.
- Brand CRUD.
- Media upload functionality.
- Affiliate destination management.

Acceptance criteria:

- Unauthenticated users cannot access admin endpoints.
- Administrators can manage products.
- Image uploads work securely.
- Affiliate links are validated.
- Administrative actions are protected.

### Phase 4 — Public Website Development

Objectives:

Build the complete public-facing ORLUNE website.

Pages:

- Homepage.
- Explore.
- Product details.
- Categories.
- Brands.
- Collections.
- Blog.
- Article details.
- About.
- Contact.
- Legal pages.

Deliverables:

- Fully responsive website.
- Product browsing.
- Product filtering.
- Search.
- Article reading.
- Product recommendations.
- Affiliate purchase buttons.

Acceptance criteria:

- Public pages work without login.
- Product information comes from the backend.
- No placeholder content remains in production.
- Mobile layouts work correctly.
- All navigation and interactive elements function.

### Phase 5 — Content Management and Affiliate Tracking

Objectives:

- Build article editor.
- Implement draft and publishing workflows.
- Implement collection management.
- Integrate article-product relationships.
- Implement outbound affiliate click tracking.
- Build analytics dashboard.

Deliverables:

- Complete editorial CMS.
- Product collection management.
- Affiliate click records.
- Product performance reports.
- Article performance reports.

Acceptance criteria:

- Administrators can publish articles.
- Published content appears publicly.
- Affiliate clicks are recorded correctly.
- Click tracking does not claim to represent confirmed sales.
- Analytics use actual database records.

### Phase 6 — SEO, Performance and Quality Assurance

Objectives:

- Implement metadata.
- Implement structured data.
- Generate sitemap.
- Configure robots.txt.
- Optimize images.
- Improve loading performance.
- Review accessibility.
- Test security.
- Test API behavior.
- Review mobile responsiveness.

Deliverables:

- SEO-ready public pages.
- Optimized images.
- Functional sitemap.
- Test reports.
- Security review.
- Performance review.

Acceptance criteria:

- Important pages are indexable.
- Metadata is unique and correct.
- No broken internal links.
- No critical security vulnerabilities identified.
- Core user journeys work on mobile and desktop.

### Phase 7 — Production Deployment and Launch

Objectives:

- Configure production hosting.
- Configure PostgreSQL.
- Configure environment secrets.
- Configure Cloudinary.
- Configure custom domain.
- Enable HTTPS.
- Configure backups.
- Configure monitoring.
- Deploy frontend and backend.
- Perform final production testing.

Deliverables:

- Live ORLUNE website.
- Production database.
- Working admin dashboard.
- Functional affiliate links.
- Deployment documentation.
- Backup and recovery instructions.

Acceptance criteria:

- Production website works.
- Admin login works.
- Product and article management work.
- Affiliate destinations work.
- HTTPS is enabled.
- No development credentials are exposed.

---

## 13. Testing Requirements

Use automated tests wherever practical.

**Backend**
- Laravel feature tests.
- API validation tests.
- Authentication tests.
- Authorization tests.
- Database relationship tests.
- Affiliate click tracking tests.

**Frontend**
- Component tests.
- Page rendering tests.
- API integration tests.
- Form validation tests.
- Navigation tests.

**End-to-end**
- Administrator login.
- Product creation.
- Image upload.
- Article publication.
- Public product browsing.
- Affiliate link clicking.

Do not mark a feature complete merely because its interface looks finished.

Verify its actual behavior.

---

## 14. Project Development Rules

Follow these rules throughout implementation:

1. Work only on the currently requested phase.
2. Do not skip architectural planning.
3. Do not generate unnecessary features.
4. Do not introduce additional technologies without justification.
5. Keep frontend and backend responsibilities separated.
6. Use reusable components.
7. Maintain consistent naming conventions.
8. Keep code readable and maintainable.
9. Avoid duplicated business logic.
10. Never hardcode production credentials.
11. Never fabricate analytics.
12. Never use placeholder affiliate URLs in production.
13. Never expose private configuration.
14. Write tests for critical business logic.
15. Update documentation after every phase.

Before completing each phase, provide:

- Summary of implementation.
- Files created or modified.
- Database changes.
- API endpoints created.
- Tests executed.
- Test results.
- Known limitations.
- Remaining tasks.
- Instructions for running the project.

Do not silently move into the next phase.

Wait for approval before proceeding.

---

## 15. Final Product Expectation

ORLUNE should become a premium, trustworthy, content-driven product discovery platform.

The experience should prioritize:

- Excellent editorial design.
- Useful product recommendations.
- High-quality articles.
- Fast navigation.
- Search engine visibility.
- Pinterest traffic acquisition.
- Reliable affiliate tracking.
- Secure administration.
- Low operational costs.
- Long-term maintainability.

The goal is not to build the largest application possible.

The goal is to build a focused, polished, functional affiliate business that can attract an international audience and generate sustainable revenue.

---

**START WITH PHASE 1 ONLY.**

First inspect the development environment and available tools, propose the initial folder structure and architecture, and identify any missing prerequisites.

Do not begin Phase 2 until Phase 1 has been completed, tested, documented, and approved.
