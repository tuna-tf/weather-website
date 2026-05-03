// variables

const _myButton = document.getElementsByClassName('content__button');
const _switchToImperial = document.getElementById('switch-to-imperial');
const _tempCelsius = document.getElementById('temp-celsius');
const _tempFahrenheit = document.getElementById('temp-fahrenheit');
const _windKmph = document.getElementById('wind-kmh');
const _windMph = document.getElementById('wind-mph');
const _precipMm = document.getElementById('precip-mm');
const _precipIn = document.getElementById('precip-in');
const _anyButton = document.querySelectorAll('#switch-units input');

const _tempMaps = new Map([
    ['temp', 'celsius'],
    ['wind', 'kmh'],
    ['precip', 'mm']
]);

changeURL = (url, temp=_tempMaps.get("temp"), wind=_tempMaps.get("wind"), precip=_tempMaps.get("precip")) => {
    const urlObj = new URL(url);
    //console.log(temp, wind, precip);
    if (wind === "mph") {
        urlObj.searchParams.append("wind_speed_unit", "mph");
    }
    if (temp === "fahrenheit") {
        urlObj.searchParams.append("temperature_unit", "fahrenheit");
    }
    if (precip === "in") {
        urlObj.searchParams.append("precipitation_unit", "inch");
    }
    return(urlObj.toString())
}

// --- current weather url --- //
function currentWeatherURL(){
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,precipitation&timezone=GMT&past_days=0&forecast_days=7`
    return(changeURL(url))
}

// --- hourly weather url --- //
function hourlyWeatherURL(){
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,weather_code&timezone=GMT&past_days=0&forecast_days=7`;
    return(changeURL(url))
}

// --- daily weather url --- //
function dailyWeatherURL(){
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=GMT&past_days=0&forecast_days=7`;
    return(changeURL(url))
}

// toggle button logic
const toggleUnits = [
    [_tempCelsius, _tempFahrenheit],
    [_windKmph, _windMph],
    [_precipMm, _precipIn]
]

_switchToImperial.addEventListener('change', function() {
    toggleUnits.forEach(([metric, imperial]) => {
        metric.checked = !this.checked;
        imperial.checked = this.checked;
    });
    if (_switchToImperial.checked) {
        _tempMaps.set("temp", "fahrenheit");
        _tempMaps.set("wind", "mph");
        _tempMaps.set("precip", "in");
    } else {
        _tempMaps.set("temp", "celsius");
        _tempMaps.set("wind", "kmh");
        _tempMaps.set("precip", "mm");
    }
});

toggleUnits.forEach(([metric, imperial]) => {
    metric.checked = true;
    metric.addEventListener('change', function(){
        _switchToImperial.checked = false;
        if (metric.checked) {
            imperial.checked = false;
        } else {
            metric.checked = true;
        }
    })

    imperial.addEventListener('change', function(){
        if (imperial.checked) {
            metric.checked = false;
        } else {
            imperial.checked = true;
        }
    })
});

_anyButton.forEach(element => {
    element.addEventListener('change', (e) => {
        let currentId = String(e.target.id);
        let weatherLocation = currentId.split('-');
        _tempMaps.set(weatherLocation[0], weatherLocation[1]);

        // run the new url(s)
        getHourlyDateAndTemps(longitude, latitude);
        dailyForecast();
    })
});

