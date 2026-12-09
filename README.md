# Simon Hyde | Portfolio

A responsive personal portfolio website built with **HTML5**, **CSS3**, **Bootstrap 5** and **JavaScript**, created for the *Web Applications in the AI Era* module at IADT (Business and Digital Technology).

**Live site:** https://d3nh79medx200v.cloudfront.net

---

## Features

- **Responsive layout** using Bootstrap 5's grid and flex utilities, so it works on phones, tablets and desktops
- **About, Skills and Projects** sections, including my Prestige Motors website project
- **Live weather** powered by the [OpenWeather API](https://openweathermap.org/api):
  - Loads automatically for the visitor's location (or Dublin if location isn't shared)
  - City search, including names with spaces and accents
  - Temperature, feels like, high/low, humidity, wind, pressure, visibility, cloud cover, sunrise and sunset
  - 5-day forecast
  - Animated scenes for sun, clouds, rain, storms, snow, mist and night, with a still version for visitors who turn on "reduce motion"
- **Contact** button that opens the visitor's email app, plus a Gmail link
- Semantic HTML (`header`, `main`, `section`, `article`, `figure`) for better accessibility

## Built With

| Technology | Purpose |
|---|---|
| HTML5 | Page structure |
| CSS3 | Custom styling and animations |
| [Bootstrap 5.3](https://getbootstrap.com/) | Layout and components (loaded from CDN) |
| JavaScript | Live weather section |
| [OpenWeather API](https://openweathermap.org/api) | Weather data |
| AWS S3 + CloudFront | Hosting |

## Project Structure

```
web-app-ca/
├── index.html          # Main page
├── css/
│   └── style.css       # Custom styles (colour scheme, cards, weather animations)
├── js/
│   └── weather.js      # Live weather section
├── images/
│   ├── profile.jpg
│   ├── cars.png
│   └── golf.jpg
├── docs/
│   └── Reflection.docx # Final assessment reflection
├── aws/
│   └── bucket-policy.json # S3 bucket policy (reference copy, not part of the website)
├── .gitignore
└── README.md
```

## Running Locally

No build step is needed.

1. Clone the repository:
   ```bash
   git clone https://github.com/simonlaurencehyde/web-app-ca.git
   ```
2. Open `index.html` in a web browser.

An internet connection is needed for Bootstrap (CDN) and the weather data.

## Deployment

The site is hosted on **Amazon Web Services**:

- Files are stored in a **private Amazon S3 bucket** in the Ireland (eu-west-1) region.
- **Amazon CloudFront** delivers the site worldwide over HTTPS and is the only way to reach the files (Origin Access Control).
- The bucket policy in [`aws/bucket-policy.json`](aws/bucket-policy.json) lets only this site's CloudFront distribution **read** files from the bucket. It cannot upload, change or delete them, and S3 Block Public Access is turned on, so nobody can open the bucket directly.
- To publish changes, upload the changed website files (`index.html`, `css/`, `js/`, `images/`, `docs/`) to the S3 bucket, keeping the same folder structure, then create a CloudFront invalidation so visitors get the new version. The `aws/` folder, `README.md` and `.gitignore` are not uploaded.

## Known Limitations

- The OpenWeather API key is stored in `js/weather.js`, so anyone can see it in the page source. In a production site the key would be kept on a server (for example behind an AWS Lambda function) and not in the browser code.

## Reflection

My reflection on building this project, including how I used AI tools, is in [`docs/Reflection.docx`](docs/Reflection.docx).

## Author

**Simon Hyde**: Business and Digital Technology student, IADT

- GitHub: [@simonlaurencehyde](https://github.com/simonlaurencehyde)
- LinkedIn: [simon-laurence-hyde](https://www.linkedin.com/in/simon-laurence-hyde/)
