// keep weatherCodesjson globally re-usable
window.appState = window.appState || {};

async function loadWeatherCodes() {
	const response = await fetch('js/weatherCodes.json');
	if (!response.ok) {
		throw new Error(`Failed to load weather codes: ${response.status}`);
	}

	return response.json();
}

window.appState.weatherCodesPromise = loadWeatherCodes()
	.then((data) => {
		window.appState.weatherCodes = data;
		return data;
	})
	.catch((error) => {
		console.error(error.message);
		return null;
	});

window.getWeatherByCode = function(code) {
	if (!window.appState.weatherCodes) {
		return null;
	}

	return window.appState.weatherCodes[String(code)] || null;
};
