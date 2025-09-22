# Dashboard CSS Components

This directory contains the modular CSS components for the dashboard, separated from the original monolithic `dashboard.css` file.

## Component Structure

### 📁 Component Files

1. **`dashboard-header.css`** - Dashboard header and top bar
   - Main header with navigation
   - Brand/logo and title
   - User menu and dropdown
   - View buttons (list/Kanban)
   - Responsive header design

2. **`dashboard-base.css`** - Base styles and general layout
   - Body and container styles
   - Main content and empty state
   - Common base styles

3. **`summary-cards.css`** - Summary cards
   - Statistics cards (pending, in progress, completed)
   - Summary container and description

4. **`search-filter.css`** - Search and filters
   - Search box and filters
   - Search icons

5. **`buttons.css`** - Button components
   - Primary and secondary buttons
   - Action buttons (add-task, floating)
   - Icon buttons

6. **`task-modal.css`** - Task modal
   - Modal container and overlay
   - Modal header
   - Close buttons

7. **`forms.css`** - Forms
   - Inputs, textareas, selects
   - Form groups and rows
   - Custom datetime picker
   - Form validation

8. **`task-cards.css`** - Task cards
   - Individual task cards
   - Task items and headers
   - Task actions and hover effects

9. **`kanban-board.css`** - Kanban board
   - Board grid
   - Kanban columns
   - Column headers
   - Task counts

10. **`list-view.css`** - List view
    - Tasks header
    - Task rows
    - List view layout
    - Task row metadata

11. **`status-priority.css`** - Status and priority
    - Priority colors (high, medium, low)
    - Status badges
    - Visual indicators

12. **`notifications.css`** - Notification system
    - App notifications
    - Notification types (success, error, warning, info)
    - Notification animations

13. **`responsive.css`** - Responsive design
    - Mobile media queries
    - Adaptive layout
    - Horizontal scroll in mobile Kanban

## 📋 Main File

**`dashboard-modular.css`** - Main entry point that imports all components.

## 🚀 Usage

To use the modular CSS, simply import the main file:

```html
<link rel="stylesheet" href="../styles/dashboard-modular.css">
```

## ✅ Benefits

- **Maintainability**: Each component is independent and easy to maintain
- **Reusability**: Components can be reused in other pages
- **Organization**: More organized and easier to find code
- **Performance**: More efficient loading (though with more HTTP requests)
- **Scalability**: Easy to add new components without affecting existing ones

## 🔧 Modifications

To modify a specific component, edit the corresponding file in this directory. Changes will be reflected automatically since the main file imports all components.

## 📱 Responsive Design

Responsive design is centralized in `responsive.css` to maintain consistency across all breakpoints.
