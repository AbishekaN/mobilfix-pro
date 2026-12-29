# MobilFix Pro

A bilingual e-commerce and mobile repair platform based in
Borlänge, Sweden, designed for mobile accessories, spare
parts and repair services with nationwide delivery.

## Technology Stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- next-intl
- Motion
- Lucide React
- Zod
- Supabase (integration in progress)
- PostgreSQL (integration in progress)

## Development Progress

### Completed

- Responsive bilingual storefront
- Swedish and English language support
- Product catalogue and filtering
- Dynamic product detail pages
- Device catalogue supporting 43 brands
- Shopping cart and wishlist
- Repair request interface
- Responsive navigation and footer
- Reusable UI components

### In Progress

- Supabase database integration
- Customer registration and authentication
- Administrator authentication
- Role-based access control

### Planned

- Customer dashboard
- Admin dashboard
- Inventory management
- Online payments and checkout
- Order tracking
- Repair booking management
- Pre-order management
- AI-powered customer support

## Getting Started

Clone the repository:

```bash
git clone https://github.com/AbishekaN/mobilfix-pro.git
cd mobilfix-pro
```

Install dependencies:

```bash
npm install
```

Create the environment file:

```bash
cp .env.example .env.local
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Available Commands

| Command | Description |
|---------|-------------|
| npm run dev | Start development server |
| npm run lint | Run ESLint |
| npm run build | Create production build |
| npm start | Start production server |

## Database Configuration

MobilFix Pro is integrating Supabase for PostgreSQL
database management and authentication.

Configure the following environment variables in
`.env.local`:

```env
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

## Security

- Keep sensitive credentials outside version control.
- Never expose privileged keys through public variables.
- Apply Row Level Security to exposed database tables.
- Validate user input and access permissions server-side.
- Maintain secure authentication and session management.

## Internationalisation

The application supports two languages:

- Swedish (sv) – Default
- English (en)

Translation files:

- `messages/sv.json`
- `messages/en.json`

## Roadmap

- [x] Project architecture and design system
- [x] Bilingual storefront
- [x] Product catalogue
- [x] Product detail pages
- [x] Shopping cart and wishlist
- [ ] Database integration
- [ ] Authentication and authorization
- [ ] Admin dashboard
- [ ] Inventory management
- [ ] Payment integration
- [ ] AI chatbot
- [ ] Production deployment
