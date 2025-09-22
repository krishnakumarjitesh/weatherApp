 const APIKEY = 'c4b469446da64a62a7455412241903';
    const searchBtn = document.getElementById('searchBtn');
    const cityInput = document.getElementById('cityInput');
    const outputCard = document.getElementById('outputCard');
    const cityName = document.getElementById('city-name');
    const dateTime = document.getElementById('date-time');
    const temp = document.getElementById('temp');
    const feelsLike = document.getElementById('feels-like');
    const wind = document.getElementById('wind');
    const humidity = document.getElementById('humidity');
    const visibility = document.getElementById('visibility');
    const airQuality = document.getElementById('air-quality');
    const weatherIcon = document.getElementById('weather-icon');
    const condition = document.getElementById('condition');
    const forecastContainer = document.getElementById('forecastContainer');
    const toggleUnitBtn = document.getElementById('toggleUnit');

    let currentWeather = null;
    let forecastWeather = null;
    let useCelsius = true;

    async function getData(city) {
      const response = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${APIKEY}&q=${city}&days=3&aqi=yes`
      );
      return await response.json();
    }

    function renderWeather(result) {
      currentWeather = result.current;
      forecastWeather = result.forecast.forecastday;

      cityName.innerText = `${result.location.name}, ${result.location.region}`;
      dateTime.innerText = `Updated: ${new Date(result.location.localtime).toLocaleDateString('en-GB').split('/').join('-')} | ${new Date(result.location.localtime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;

      updateTemperatureDisplay();

      wind.innerText = `${currentWeather.wind_kph} km/h`;
      humidity.innerText = `${currentWeather.humidity}%`;
      visibility.innerText = `${currentWeather.vis_km} km`;
      airQuality.innerText = `PM2.5: ${currentWeather.air_quality.pm2_5}`;
      weatherIcon.src = `https:${currentWeather.condition.icon}`;
      condition.innerText = currentWeather.condition.text;

      // Forecast
      forecastContainer.innerHTML = '';
      forecastWeather.forEach(day => {
        const forecastItem = document.createElement('div');
        forecastItem.classList.add('forecast-item');
        forecastItem.innerHTML = `
          <p><strong>${new Date(day.date).toLocaleDateString('en-GB')}</strong></p>
          <img src="https:${day.day.condition.icon}" alt="Weather Icon">
          <p class="forecast-temp">${useCelsius ? day.day.avgtemp_c + '°C' : day.day.avgtemp_f + '°F'}</p>
          <p>${day.day.condition.text}</p>
          <p>🌬 ${day.day.maxwind_kph} km/h</p>
          <p>💧 ${day.day.avghumidity}%</p>
          <p>👀 ${day.day.avgvis_km} km</p>
        `;
        forecastContainer.appendChild(forecastItem);
      });
    }

    function updateTemperatureDisplay() {
      if (!currentWeather) return;
      temp.innerText = useCelsius ? `${currentWeather.temp_c}°C` : `${currentWeather.temp_f}°F`;
      feelsLike.innerText = useCelsius ? `Feels Like: ${currentWeather.feelslike_c}°C` : `Feels Like: ${currentWeather.feelslike_f}°F`;

      // Update forecast temps too
      document.querySelectorAll('.forecast-temp').forEach((el, idx) => {
        el.innerText = useCelsius ? `${forecastWeather[idx].day.avgtemp_c}°C` : `${forecastWeather[idx].day.avgtemp_f}°F`;
      });
    }

    searchBtn.addEventListener('click', async () => {
      const input = cityInput.value.trim();
      if (!input) {
        cityName.innerText = "⚠ Please enter a city name";
        outputCard.style.display = "block";
        return;
      }
      try {
        const result = await getData(input);
        if (result.error) {
          cityName.innerText = "❌ City not found!";
          outputCard.style.display = "block";
          forecastContainer.innerHTML = "";
          return;
        }
        outputCard.style.display = 'block';
        renderWeather(result);
      } catch (err) {
        console.error(err);
        cityName.innerText = "⚠ Error fetching data!";
        outputCard.style.display = "block";
        forecastContainer.innerHTML = "";
      }
    });

    cityInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') searchBtn.click();
    });

    toggleUnitBtn.addEventListener('click', () => {
      useCelsius = !useCelsius;
      toggleUnitBtn.innerText = useCelsius ? "°C" : "°F";
      updateTemperatureDisplay();
    });