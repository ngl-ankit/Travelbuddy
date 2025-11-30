# Travel Buddy 🌍

A modern travel planning application built with React, TypeScript, and Vite. Book destinations, manage your travel plans, and explore exciting travel tips.

## Features

- 🏖️ Browse and search destinations
- 📅 Book travel packages with customizable dates and guests
- 👤 User authentication (Login/Register)
- 📋 Personal profile with booking history
- 💳 Download booking receipts as PDF
- 🖨️ Print receipts
- 📱 Responsive design for all devices

## Tech Stack

- **Frontend Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + Custom Components
- **Routing**: React Router v6
- **PDF Generation**: jsPDF + html2canvas
- **Icons**: Lucide React

## Project Structure

```
travel-buddy/
├── src/
│   └── frontend/
│       └── src/
│           ├── pages/          # Page components (Home, Destinations, Booking, etc.)
│           ├── components/     # Reusable UI components
│           ├── lib/           # Utilities and context (auth, storage, etc.)
│           ├── constants/     # App constants and configuration
│           ├── data/          # Mock data for destinations
│           └── internal-components/  # Core app components
├── public/                    # Static assets
├── index.html                # Entry HTML
├── vite.config.ts           # Vite configuration
└── package.json             # Dependencies

```

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm, yarn, or bun package manager

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd travel-buddy
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
bun install
```

3. Start the development server:
```bash
npm run dev
# or
yarn dev
# or
bun dev
```

4. Open your browser and visit `http://localhost:3000`

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally

## Key Pages

- **Home (/)** - Landing page with hero section and featured destinations
- **/destinations** - Browse all available travel destinations
- **/destinations/:id** - Detailed view of a specific destination
- **/booking/:id** - Book a destination with date and guest selection
- **/login** - User login
- **/register** - New user registration
- **/profile** - View bookings and account information
- **/travel-tips** - Helpful travel tips and advice
- **/about** - About the application
- **/contact** - Contact information

## Authentication

The app uses a local storage-based authentication system for demo purposes:
- Register with name, email, and password
- Login persists across sessions
- User-specific booking data

**Note**: For production use, replace with a proper backend authentication system.

## Data Storage

Currently uses browser localStorage for:
- User authentication state
- Booking data
- User profiles

**Note**: For production, implement a proper database backend.

## Building for Production

```bash
npm run build
```

The build output will be in the `dist` directory, ready to be deployed to any static hosting service.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

ISC

## Author

Built with ❤️ using React and TypeScript