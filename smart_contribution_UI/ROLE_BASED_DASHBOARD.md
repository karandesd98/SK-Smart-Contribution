# Role-Based Dashboard Implementation

## Overview
Created a complete role-based UI system for your contribution calculator app with two distinct dashboards for `ROLE_ADMIN` and `ROLE_GUEST` users.

## Files Created/Modified

### 1. **User Model** - `src/models/User.ts`
Added `role` field to store user roles:
```typescript
role?: string;  // "ROLE_ADMIN" or "ROLE_GUEST"
```

### 2. **Admin Dashboard** - `src/pages/users/AdminDashboard.tsx` ✨ NEW
Features:
- 4 Admin stats cards (Total Users, Contributions, Projects, System Status)
- Admin Control buttons (Manage Users, View Reports, System Settings, View Logs)
- Recent Activity feed
- Professional admin-focused layout

### 3. **Guest Dashboard** - `src/pages/users/GuestDashboard.tsx` ✨ NEW
Features:
- 4 User stats cards (My Contributions, This Month, My Rank, Avg Score)
- Quick Actions (Calculate, View History, Download)
- Recent Contributions history with points display
- User-focused contribution tracking interface

### 4. **Updated Home** - `src/pages/users/Userhome.tsx`
Now intelligently routes to appropriate dashboard:
```typescript
{isAdmin ? <AdminDashboard /> : <GuestDashboard />}
```

### 5. **Enhanced Navbar** - `src/components/Navbar.tsx`
Updated with role-based features:
- **Admin menu**: Dashboard, Users, Settings
- **Guest menu**: Dashboard, Profile
- **User badge**: Shows role indicator (🔑 Admin / 👤 Guest)
- Dynamic navigation based on `user.role`

## How It Works

### Authentication Flow
1. User logs in with their credentials
2. Backend sends back user data with `role` field
3. Frontend stores user data (including role) in Zustand auth store
4. Dashboard component checks `user?.role === "ROLE_ADMIN"`
5. Appropriate dashboard is rendered

### Role Check Implementation
```typescript
const isAdmin = user?.role === "ROLE_ADMIN";

// In Navbar
const navLinks = checkLogin()
  ? isAdmin
    ? [/* Admin links */]
    : [/* Guest links */]
  : [/* Public links */];

// In Dashboard
{isAdmin ? <AdminDashboard /> : <GuestDashboard />}
```

## Styling
- Both dashboards use Tailwind CSS with dark mode support
- Framer Motion animations for smooth transitions
- Lucide React icons for professional appearance
- Gradient backgrounds and modern card design
- Fully responsive (mobile, tablet, desktop)

## Customization Guide

### Change Role Values
If your backend uses different role names, update:
```typescript
// In Navbar.tsx, AdminDashboard.tsx, etc.
const isAdmin = user?.role === "YOUR_ROLE_NAME";
```

### Modify Dashboard Content
Edit the `stats` array in respective dashboard files to change:
- Card titles and values
- Icons
- Colors
- Number of cards

### Add More Roles
Create new dashboard components and add conditional rendering:
```typescript
if (user?.role === "ROLE_MODERATOR") {
  return <ModeratorDashboard />;
}
```

## Browser Testing
1. Login as Admin user → Admin Dashboard displays with admin controls
2. Login as Guest user → Guest Dashboard displays with contribution tracking
3. Navbar shows appropriate links and role badge
4. Dark mode works on both dashboards
5. Mobile responsive design functions correctly

## Next Steps
1. Connect to your backend to get real user data with roles
2. Update stats to show actual data from your API
3. Add functionality to buttons (Manage Users, Calculate, etc.)
4. Create additional pages for admin controls
5. Add role-based access protection to routes

---
**Status**: ✅ Ready to use
**Responsive**: ✅ Mobile, Tablet, Desktop
**Dark Mode**: ✅ Supported
**Animations**: ✅ Framer Motion
