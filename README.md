# beije Custom Package Builder

A responsive web app for creating custom subscription packages for beije's menstrual and wellness products. Built with Next.js 15, TypeScript, and Redux.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see it in action.

## What It Does

Users can:
- Browse menstrual products (pads, tampons) and support products (heat bands, supplements)
- Add products to their package with quantity controls
- See their cart summary update in real-time
- Choose delivery frequency
- View products organized by category with collapsible groups

The interface is fully responsive and works on mobile, tablet, and desktop.

## Tech Stack

- **Next.js 15** - Using the App Router
- **TypeScript** - For type safety
- **Redux Toolkit** - State management
- **Tailwind CSS** - Styling

## Project Structure

```
app/
├── layout.tsx              # Root layout with Redux provider
├── page.tsx                # Main page
└── globals.css             # Global styles

components/
├── ProductCard.tsx         # Individual product with +/- controls
├── ProductGroup.tsx        # Collapsible product category
└── PackageSummary.tsx      # Cart summary sidebar

lib/
├── store.ts                # Redux store setup
├── hooks.ts                # Typed Redux hooks
├── StoreProvider.tsx       # Redux provider component
└── features/
    └── packageSlice.ts     # Product state, cart logic, actions

types/
└── index.ts                # TypeScript interfaces
```

## Available Scripts

- `npm run dev` - Start development server (with Turbopack)
- `npm run build` - Build for production
- `npm start` - Run production build
- `npm run lint` - Lint the code
- `npm run format` - Format with Prettier

## State Management

Using Redux Toolkit with these main actions:

- `addProduct(product)` - Add item to cart (or +1 if already added)
- `removeProduct(productId)` - Remove one or delete if quantity is 1
- `updateQuantity({ id, quantity })` - Set exact quantity
- `clearSelection()` - Empty the cart
- `setDeliveryFrequency(months)` - Update delivery schedule

All selections are stored in Redux so they persist across tab changes and component re-renders.

## Product Catalog

The app currently uses mock data with these product groups:

**Menstrual Products:**
- beije Ped (Standard, Super, Super+)
- beije Günlük Ped (Daily pads in different sizes)
- beije Tampon (Mini, Standard, Super)

**Support Products:**
- Isı Bandı (Heat bands in 2-pack and 4-pack)
- beije Cycle Essentials (Menstrual health supplements)
- beije Cranberry Essentials (Urinary health supplements)

All prices are in Turkish Lira (₺).

## Responsive Design

The layout adapts to different screen sizes:
- **Mobile**: Single column, products stack vertically
- **Tablet**: Better spacing, responsive grid
- **Desktop**: Two-column layout with sticky sidebar for cart

Responsive breakpoints use Tailwind's standard sizes (sm, lg, etc.).

## Notes

- Product data is currently mocked in `packageSlice.ts` - in production this would come from an API
- Images/icons use SVG and could be replaced with actual product photos
- The checkout button is a placeholder - would need payment integration

## License

MIT