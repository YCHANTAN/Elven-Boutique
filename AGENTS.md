# AGENTS.md

# Elven Boutique
A modern flower shop e-commerce website.

---

# Objective

Build a complete full-stack flower shop application named **Elven Boutique**.

The project consists of:

- Customer Website
- Admin Dashboard
- REST API Backend
- PostgreSQL Database

The final application should feel elegant, calm, premium, and natural.

The goal is **not** to create a flashy website.

The goal is to create a website that looks like a real boutique flower shop.

---

# Tech Stack

## Frontend

- React
- TypeScript
- Tailwind CSS
- React Router
- Axios
- React Hook Form
- Zod
- TanStack Query
- Framer Motion (subtle animations only)

---

## Backend

- Node.js
- Express
- TypeScript

Architecture

```
src/
    controllers/
    routes/
    middleware/
    services/
    repositories/
    models/
    utils/
    config/
```

---

## Database

PostgreSQL

Recommended ORM

- Prisma

Use migrations.

Never hardcode SQL.

---

# Code Style

Always use

TypeScript strict mode

Avoid

- any
- inline styles
- duplicated code
- giant components

Keep components under

200 lines whenever possible.

Split reusable UI into components.

---

# Folder Structure

Frontend

```
src/
    components/
    pages/
    layouts/
    hooks/
    services/
    types/
    utils/
    assets/
    context/
```

Backend

```
src/
    controllers/
    routes/
    middleware/
    services/
    repositories/
    prisma/
```

---

# UI Philosophy

Minimalism first.

Every element should have a purpose.

If removing an element makes the interface cleaner without losing functionality,

remove it.

Avoid decorative clutter.

Avoid unnecessary icons.

Avoid gradients everywhere.

Avoid glowing effects.

Avoid neon colors.

Avoid oversized buttons.

Whitespace is preferred over decorations.

---

# Design Language

Theme

Elegant Flower Boutique

Feeling

- calm
- premium
- warm
- welcoming
- natural

Color Palette

Primary

Soft Forest Green

Secondary

Cream

Accent

Muted Sage

Background

Warm White

Text

Dark Gray

Danger

Muted Red

Success

Natural Green

Never use

- neon green
- bright red
- saturated blue
- flashy gradients

---

# Typography

Use

Inter

or

Poppins

Large readable headings.

Comfortable spacing.

Rounded corners.

Subtle shadows only.

---

# Components

Buttons

Simple

Rounded

Small hover effect

Cards

Clean

Soft shadow

Rounded

Forms

Large inputs

Clear validation

Readable labels

Tables

Minimal

Alternating row background

Responsive

---

# Animations

Animations must be subtle.

Allowed

- Fade
- Small slide
- Scale 1.02 hover

Avoid

- bouncing
- spinning
- excessive transitions
- parallax

---

# Responsive Design

Mobile First

Support

- Mobile
- Tablet
- Desktop

No horizontal scrolling.

---

# Images

Use high-quality flower photography.

Keep image ratios consistent.

Lazy load images.

---

# Accessibility

Always include

- alt text
- keyboard navigation
- visible focus state
- semantic HTML

---

# API

REST API

Naming

GET /products

POST /products

PATCH /products/:id

DELETE /products/:id

Same convention for

categories

orders

customers

authentication

---

# Validation

Frontend

React Hook Form

Zod

Backend

Validate every request.

Never trust client input.

---

# Error Handling

Consistent API response

Success

```

{
success: true,
data: {}
}

```

Error

```

{
success: false,
message: ""
}

```

---

# Database Rules

Never delete important data permanently.

Prefer soft deletes when applicable.

Use foreign keys.

Normalize data.

---

# Performance

Lazy loading

Pagination

Memoization

Optimized images

Debounced search

---

# Git

Use meaningful commits.

Feature branches

Small commits

---

# AI Rules

When generating code

Always

- write clean code
- use reusable components
- separate business logic
- avoid duplication
- use TypeScript types everywhere
- create scalable architecture
- prefer readability over cleverness

Never generate placeholder spaghetti code.

Every file should be production-quality.

---

# Project Identity

Store Name

Elven Boutique

Business

Flower Shop

Products

Fresh flowers

Bouquets

Wedding flowers

Gift flowers

Plants

Seasonal arrangements

Gift bundles

The overall experience should resemble a premium boutique flower store rather than a generic e-commerce website.