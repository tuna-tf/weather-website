const hourlyBox = document.querySelector('.box__hourly');
const mainBox = document.querySelector('.sidebar__hourly');
const daySelector = document.querySelector('.box__header-menu button');
const daySelectorDropdown = document.querySelectorAll('.main__sidebar .box__header-menu form.units__content .content__button label');
const myDay = document.getElementById('day');
const currentStatTemp = document.querySelector(".stats__temperature h2");
const currentDateDay = document.querySelector("#date");
const currentFeelslike = document.querySelector("#stats-feelslike .value");
const currentHumidity = document.querySelector("#stats-humidity .value");
const currentWind = document.querySelector("#stats-wind .value");
const currentPrecipitation = document.querySelector("#stats-precipitation .value");

const optionsLong = { weekday: "long" }; //monday-sunday
const monthsShort = { month: "short"}; //jan-dec
const dailyTemps = new Map();


// --- current day forecast --- //
async function currentForecast(day){
    try{
        let url = window.currentWeatherURL();
        
        let currentDayDate = dailyTemps.keys().next().value;
        let currentMonthDate = new Intl.DateTimeFormat("en-US", monthsShort).format(day);
        let currentDate = day.getDate();
        let currentYear = day.getFullYear();

        let response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        let currentTempsAndStuff = await response.json();
        // set the values
        currentDateDay.innerText = `${currentDayDate}, ${currentMonthDate} ${currentDate}, ${currentYear}`;
        currentStatTemp.innerText = `${Math.floor(currentTempsAndStuff.current.temperature_2m)}°`;
        currentFeelslike.innerText = `${Math.floor(currentTempsAndStuff.current.apparent_temperature)}°`;
        currentHumidity.innerText = `${Math.floor(currentTempsAndStuff.current.relative_humidity_2m)}%`;
        currentWind.innerText = `${Math.floor(currentTempsAndStuff.current.wind_speed_10m)} ${currentTempsAndStuff.current_units.wind_speed_10m}`;
        currentPrecipitation.innerText = `${currentTempsAndStuff.current.precipitation} ${currentTempsAndStuff.current_units.precipitation}`;

        console.log(currentTempsAndStuff)

    } catch (error) {
        console.log(error.message)
    }
}

function setMyDays(hourlyTime, hourlyTemps, hourlyWeather){
    let myTemps = [];
    let myWeather = [];
    let firstDate;
    for (let i = 0; i < hourlyTime.length; i++){
        const date = new Date(hourlyTime[i]);
        // find if a day is monday-sunday
        const day = new Intl.DateTimeFormat("en-US", optionsLong).format(date);
        if (i == 0) {
            firstDate = date;
        }

        myTemps.push(hourlyTemps[i])
        myWeather.push(hourlyWeather[i])
        
        // a day has 24 hours, pass value to map for the following day and make array empty
        if ( (i+1) % 24 === 0){
            dailyTemps.set(day, [myTemps, myWeather])
            myTemps = [];
            myWeather = [];
        }
    }
    // run the current day
    currentForecast(firstDate);
}

async function getHourlyDateAndTemps(longitude, latitude) {
    const url = hourlyWeatherURL();
    try {
        // load up the weather code promise
        if (window.appState?.weatherCodesPromise) {
            await window.appState.weatherCodesPromise;
        }

        const currentDate = new Date();
        const currentDateDay = new Intl.DateTimeFormat("en-US", optionsLong).format(currentDate);
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        const dateAndTemps = await response.json();
        if (dateAndTemps) {
            const hourlyTime = dateAndTemps.hourly.time;
            const hourlyTemps = dateAndTemps.hourly.temperature_2m;
            const hourlyWeather = dateAndTemps.hourly.weather_code;
            
            try {
                setMyDays(hourlyTime, hourlyTemps, hourlyWeather);
            } catch (error) {
                console.error(error.message)
            }
            //run the function once
            const currentDropDown = document.getElementById(currentDateDay.toLowerCase());
            currentDropDown.checked = true;
           
            setTemperatures(currentDateDay);
        }
    } catch (error) {
        console.error(error.message);
    }
}

function setTemperatures(data){
    const myArr = dailyTemps.get(data);
    day.innerText = data;

    //remove the first element
    mainBox.innerHTML = "";

    myArr[0].forEach((temp, index) => {
        const clone = hourlyBox.cloneNode(true);
        const hourlyIcon = clone.querySelector('.hourly__weather img');
        const hourlyTime = clone.querySelector('.hourly__weather span');
        const hourlyTemps = clone.querySelector('.hourly__temps p');
        const weatherCode = myArr[1][index];
        //load weatherCodes.json by using main.js function
        const weatherData = window.getWeatherByCode(weatherCode);

        //set temps
        if (hourlyTime) {
            hourlyTemps.textContent = `${temp}°`;
        }
        //set times
        if (hourlyTemps) {
            if (index == 0) {
                hourlyTime.textContent = `12 AM`;
            } else if (index == 12) {
                hourlyTime.textContent = `12 PM`;
            } else if (index > 12){
                hourlyTime.textContent = `${index-12} PM`;
            } else {
                hourlyTime.textContent = `${index} AM`;
            }
        }
        //set weather icons
        if (hourlyIcon && weatherData) {
            hourlyIcon.src = weatherData.icon;
            hourlyIcon.alt = weatherData.label;
        }

        mainBox.appendChild(clone);
    });
};

// -- run once for default values --//
getHourlyDateAndTemps(longitude=-0.1257, latitude=51.5085);

daySelectorDropdown.forEach(element => {
    element.addEventListener('click', function(e){
        setTemperatures(e.target.innerText)
    })
});

// const date = new Date("2026-04-26T10:00");
// console.log(new Intl.DateTimeFormat("en-US", options).format(date));

