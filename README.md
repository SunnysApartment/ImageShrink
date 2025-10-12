# Overview

This is a JPEG image compression web application built with a modern React frontend and Express.js backend. The application allows users to upload JPEG images, apply various compression settings, and download optimized versions. It features a clean, responsive interface with real-time progress tracking, batch operations, and detailed compression statistics.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Styling**: Tailwind CSS with custom design system variables and shadcn/ui component library
- **State Management**: TanStack Query (React Query) for server state management and API calls
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **UI Components**: Comprehensive set of Radix UI primitives wrapped in custom components

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **File Processing**: Sharp library for image manipulation and compression
- **File Upload**: Multer middleware for handling multipart/form-data
- **Archive Creation**: JSZip for creating downloadable ZIP files
- **Development**: Custom Vite integration for seamless development experience

## Data Storage
- **Primary Storage**: In-memory storage implementation for file metadata
- **Database Ready**: Drizzle ORM configured for PostgreSQL with migration support
- **File System**: Temporary file storage in uploads directory for processing

## API Design
- **RESTful Endpoints**: Standard REST API for file operations (upload, compress, download, delete)
- **Real-time Updates**: Polling-based updates for compression progress
- **Batch Operations**: Support for multiple file uploads and bulk downloads
- **Error Handling**: Comprehensive error handling with structured responses

## Image Processing Pipeline
- **Upload Validation**: File type and size validation (JPEG only, 10MB limit)
- **Metadata Extraction**: Automatic extraction of image dimensions and properties
- **Compression Settings**: Configurable quality, presets (web/print/email), and target sizes
- **Progress Tracking**: Real-time compression progress updates
- **Result Statistics**: Compression ratios and file size reduction metrics

## Security & Validation
- **Input Validation**: Zod schemas for type-safe data validation across frontend and backend
- **File Type Validation**: Strict JPEG file type enforcement
- **Size Limits**: Configurable file size limits to prevent abuse
- **Shared Types**: Common TypeScript types and schemas between client and server

## Development Setup
- **Monorepo Structure**: Unified TypeScript configuration across client, server, and shared code
- **Hot Reload**: Vite development server with Express backend integration
- **Path Aliases**: Configured import aliases for clean code organization
- **Error Overlay**: Custom error handling in development environment

# External Dependencies

## Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form
- **Backend Framework**: Express.js with TypeScript support
- **Build Tools**: Vite, ESBuild for production builds

## UI & Styling
- **Component Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with PostCSS and Autoprefixer
- **Icons**: Lucide React icon library
- **Utilities**: clsx and tailwind-merge for conditional styling

## Data & Validation
- **Schema Validation**: Zod for runtime type validation
- **ORM**: Drizzle ORM with PostgreSQL support
- **Database Driver**: Neon serverless PostgreSQL driver

## File Processing
- **Image Manipulation**: Sharp for high-performance image processing
- **File Upload**: Multer for handling multipart form data
- **Archive Creation**: JSZip for creating downloadable ZIP files

## Development Tools
- **TypeScript**: Full TypeScript support across the stack
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Session Management**: connect-pg-simple for PostgreSQL session storage
