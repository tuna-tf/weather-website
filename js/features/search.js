const mysearch = document.getElementById('search-value');
const searchresults = document.getElementById('search-results');
const searchresultsLoading = document.getElementById('search-results-loading');
const searchButton = document.getElementById('search-button');
const mainContainer = document.querySelector(".main__container");
const mainContainerHide = document.querySelector(".noresults");

let latitude, longitude, currentLocation, currentCountry;

async function getData(data) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${data.value}`;
    try {
        if (!searchresults.hasChildNodes()){
            searchresultsLoading.classList.remove('hide');
        }
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        searchresultsLoading.classList.add('hide');

        const city = await response.json();
        if (city.results) {
            searchresults.innerHTML = ""
            searchresults.classList.remove('hide');
            city.results.forEach(element => {
                const newButton = document.createElement("button");
                newButton.onclick = function(e) {getLocation(e.target)};
                const newContent = document.createTextNode(`
                    ${element.name}, ${element.admin1}, ${element.country}, ${element.country_code}`
                );
                newButton.appendChild(newContent);
                searchresults.appendChild(newButton)
            });
        } else {
            window.currentLocation = undefined;
            searchresults.innerHTML = "";
            searchresults.classList.add('hide');
        }
    } catch (error) {
        console.error(error.message);
    }
}

async function getLocation(data){
    mysearch.value = data.innerText;
    searchresults.classList.add('hide');

    const myArray = mysearch.value.split(',');
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${myArray[0]}&count=10&language=en&format=json&countryCode=${myArray[3].trim()}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response status: ${response.status}`);
        }
        const city = await response.json();
        
        if (city.results){
            latitude = city.results[0].latitude;
            longitude = city.results[0].longitude;
            const timeZone = city.results[0].timezone;

            window.currentCountry = city.results[0].country;
            window.currentLocation = city.results[0].name;
        }
    } catch (error) {
        console.error(error.message)
    }
}

async function buttonClicked(){
    try {
        await window.getHourlyDateAndTemps(longitude, latitude);
        dailyForecast();
        const currentDay = document.querySelector("#location");
        if (!window.currentLocation) {
            mainContainer.classList.add("hide")
            mainContainerHide.classList.remove("hide")
            return
        }
        mainContainerHide.classList.add("hide")
        mainContainer.classList.remove("hide")
        currentDay.innerHTML = `${window.currentLocation}, ${window.currentCountry}`;
    } catch (error) {
        console.error("not a valid input")
    }
}

searchButton.addEventListener('click', buttonClicked)
mysearch.addEventListener('input', (e) => getData(e.target))