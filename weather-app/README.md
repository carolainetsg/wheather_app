# Weather App

This is a simple weather application that allows users to input a city name and fetches the current weather data from the Open-Meteo API. The application displays the weather information in a user-friendly format.

## Project Structure

```
weather-app
├── src
│   ├── js
│   │   ├── app.js        # Main entry point of the application
│   │   ├── api.js        # Functions to interact with the Open-Meteo API
│   │   └── utils.js      # Utility functions for formatting weather data
│   ├── css
│   │   └── style.css     # Styles for the application
│   └── index.html        # Main HTML file for the application
├── package.json           # Configuration file for npm
└── README.md              # Documentation for the project
```

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd weather-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Open the `index.html` file in your browser to run the application.**

## Usage

- Enter the name of the city in the input field and press enter or click the submit button.
- The application will fetch the weather data for the specified city and display it on the screen.

## License

This project is licensed under the MIT License.