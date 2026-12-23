# Project website previews and source code

The portfolio's Projects page now has a **View Project** button for each uploaded project.
Open the main portfolio with VS Code Live Server after extracting this ZIP.

## Project previews
- AI Career Guidance Assistant: `projects/career-guidance/frontend/dist/index.html`
- Royal Grand Hotel Website: `projects/hotel-management/site/index.html`
- Smart Electricity Usage Manager: `projects/electricity-manager/frontend/dist/index.html`

The two React/Vite frontend previews were built with relative asset paths and hash-based routing so
they can be opened from this portfolio folder through Live Server.

## Important functionality notes
- Career Guidance: the frontend preview is included. Login, registration and API-backed features need
  its Express backend and MySQL database.
- Royal Grand Hotel: the HTML/CSS pages can be previewed. PHP booking/feedback actions need XAMPP/Apache.
- Smart Electricity: the frontend preview is included. Live data and AI features need its PHP API,
  MySQL database and Python AI service. Follow the included documentation and RUN-LOCALLY.txt.

## Source downloads
The `projects/downloads/` folder contains separate ZIP files for all three source projects.
Node modules and local secret/config files are excluded. Run `npm install` in each frontend folder
when setting up development locally. For electricity, create your own backend config from the
included `backend/config/config.example.php`; never publish real API keys or database passwords.

A local preview is not the same as a public deployment. To let anyone open these projects from the
internet, deploy each project to a suitable hosting service and replace the local preview links with
the resulting public URLs.

## Project visuals
The Projects page now uses preview artwork based on the Career Guidance and Electricity Manager interfaces,
and the actual hotel entrance photograph from the Royal Grand project website. The same visuals appear on
the individual project detail pages.
