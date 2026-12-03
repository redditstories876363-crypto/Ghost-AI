We need the base chrome components that frame every editor screen - the top navbar and the left sidebar shell. these will be reused and extended in every chapter that follows.

### Editor Navbar
Create 'components/editor/editor-navbar.tsx'.

Requirements:
- Fixed-height top navbar
- left, center, and right sections
- left section contains sidebar toggle button
- use 'PaneLeftOpen' / 'PaneLeftClose' icons based on sidebar state
- right section stays empty for now
- dark background with subtle bottom border

### Project Sidebar

Create 'components/editor/project-sidebar.tsx'.

Requirements:
- Sidebar should float above the editor canvas
- opening it should not push page content
-slides in from the left
-accepts 'isOpen' prop
-header with 'Projects' title + close button
- Shadcn 'Tabs':
    - My projects
    - Shared
- Both tabs show empty placeholder state
-full-width 'New project' button at the bottom with 'Plus' icon

### Dialog Pattern

Use the existing color tokens: from 'global.css' for dialog styling

Support:
- title
- description
- footer actions

Do not build actual dialogs yet.

### Check when done
- new components compile without TypeScript errors
- no lint errors
- dialog pattern is ready for future use