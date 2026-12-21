# Café Finder ☕

A beginner-friendly café discovery website focused on Chennai. It includes a responsive interface, café search using Google Maps Platform, map markers, and browser-based favourites.

## Features
- Search cafés and neighbourhoods
- View live Google Places results and map markers (API key required)
- Save favourites in browser local storage
- Responsive layout for desktop and mobile
- Demo cards when no API key is configured

## Tech stack
HTML, CSS, JavaScript, Google Maps JavaScript API, Places API (New).

## Run locally on Windows
1. Install Visual Studio Code and Google Chrome.
2. Open this folder in VS Code.
3. Install the **Live Server** extension in VS Code.
4. Right-click `index.html` and choose **Open with Live Server**.
5. The site opens in your browser. Without a Google Maps key, it runs in demo mode.

## Enable live Google Maps search
1. Create a Google Cloud project.
2. Set up billing or request a no-cost Maps Demo Key if eligible.
3. Enable **Maps JavaScript API** and **Places API (New)**.
4. Create an API key and restrict it to the required APIs and your local website referrer.
5. Open `js/config.js` and paste the key into `GOOGLE_MAPS_API_KEY`.
6. Refresh the website.

Official setup guide: https://developers.google.com/maps/documentation/javascript/get-api-key

## Important API-key safety
This is a frontend learning project, so the browser must receive the Maps JavaScript API key. Restrict the key by website referrer and API. Never commit an unrestricted key. For production, review Google's current security and billing guidance.

## Current limitations
- The four default cards are clearly labelled sample places, not verified business listings.
- Google Places does not reliably provide amenities such as Wi-Fi, power outlets, or noise level for every café. Those features need a separate user-review/community data model.
- Favourites are stored in the current browser only. Add a backend/database and authentication for cross-device accounts.

## Suggested next improvements
- Add user-submitted Wi-Fi, outlet, seating and noise ratings
- Add filters based on community ratings
- Add login and cloud-synced favourites
- Add tests and deployment
