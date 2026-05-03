const dailyForecastBoxes = document.querySelectorAll('.stats__dailyforecast .box')
const optionsShort = { weekday: "short" }; //mon-sun

// --- daily forecast --- //
async function dailyForecast(){
    try{
        const url = window.dailyWeatherURL();

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        
        const dateAndTemps = await response.json();
    
        if (dateAndTemps){
            for (let i = 0; i < dailyForecastBoxes.length; i++){
                const imgBox = dailyForecastBoxes[i].querySelector('img');
                const txtBox = dailyForecastBoxes[i].querySelector('p');
                const tempBox = dailyForecastBoxes[i].querySelectorAll(".box__temps span");
                const weatherCode = dateAndTemps.daily.weather_code[i];

                const date = new Date(dateAndTemps.daily.time[i]);
                const day = new Intl.DateTimeFormat("en-US", optionsShort).format(date);
                //load weatherCodes.json by using main.js function
                const weatherData = window.getWeatherByCode(weatherCode);

                txtBox.innerText = day;
                tempBox[0].innerText = `${Math.floor(dateAndTemps.daily.temperature_2m_min[i])}°`
                tempBox[1].innerText = `${Math.floor(dateAndTemps.daily.temperature_2m_max[i])}°`
                imgBox.src = weatherData.icon;
            }
        }
    } catch (error) {
        console.log(error.message)
    }
}

dailyForecast();