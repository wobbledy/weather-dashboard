var apiKey = '61653e3c08785e76f3c18d12e341aa0c';


//Gets the city from the search box when the form is submitted
function getUserInput(event) {
    event.preventDefault();
    var cityInput = document.getElementById("city").value.trim();
    if (cityInput !== "") {
        getWeather(cityInput);
    }
}

//Weather API call
function getWeather(city) {
    //Lets us use the city instead of coordinates and sets the units to imperial
    var requestURL = 'https://api.openweathermap.org/data/2.5/forecast?q=' + city + '&appid=' + apiKey + '&units=imperial';
    document.getElementById("error").textContent = "";

    fetch(requestURL)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            //The API sends back cod "200" when it finds the city
            if (data.cod !== "200") {
                document.getElementById("error").textContent = "City not found. Check the spelling and try again.";
                return;
            }
            displayWeather(data);
            addToLocalStorage(data.city.name);
            showSearchHistory();
        });
}

//Saves the city in local storage, unless it's already saved
function addToLocalStorage(cityName) {
    var cities = JSON.parse(localStorage.getItem("citySearched")) || [];
    if (!cities.includes(cityName)) {
        cities.push(cityName);
    }
    localStorage.setItem("citySearched", JSON.stringify(cities));
}

//Shows each saved city as a button that searches for it again
function showSearchHistory() {
    var cities = JSON.parse(localStorage.getItem("citySearched")) || [];
    var cityList = document.getElementById("cityList");
    cityList.innerHTML = "";

    for (var i = 0; i < cities.length; i++) {
        var button = document.createElement("button");
        button.className = "btn btn-outline-secondary w-100 mb-2";
        button.textContent = cities[i];
        button.addEventListener("click", function (event) {
            getWeather(event.target.textContent);
        });
        cityList.appendChild(button);
    }
}

//Shows the current weather and the next 5 days
function displayWeather(data) {

    //Current Day
    var today = data.list[0];
    document.getElementById("cityName").textContent = data.city.name;
    document.getElementById("date").textContent = new Date().toLocaleDateString();
    document.getElementById("icon").src = "https://openweathermap.org/img/wn/" + today.weather[0].icon + "@2x.png";
    document.getElementById("temp").textContent = "Temp: " + Math.round(today.main.temp) + " °F";
    document.getElementById("wind").textContent = "Wind: " + Math.round(today.wind.speed) + " MPH";
    document.getElementById("humidity").textContent = "Humidity: " + today.main.humidity + " %";
    document.getElementById("current").classList.remove("d-none");

    //Next 5 days. The API gives a reading every 3 hours, so every 8th reading is one day later.
    var forecast = document.getElementById("forecast");
    forecast.innerHTML = "";

    for (var i = 7; i < data.list.length; i += 8) {
        var day = data.list[i];
        var date = new Date(day.dt * 1000).toLocaleDateString();

        var card = document.createElement("div");
        card.className = "col-6 col-lg";
        card.innerHTML =
            '<div class="border border-dark rounded p-3 h-100 weatherWhat">' +
                '<h4 class="h6">' + date + '</h4>' +
                '<img src="https://openweathermap.org/img/wn/' + day.weather[0].icon + '@2x.png" alt="" width="48" height="48">' +
                '<p class="mb-1 small">Temp: ' + Math.round(day.main.temp) + ' °F</p>' +
                '<p class="mb-1 small">Wind: ' + Math.round(day.wind.speed) + ' MPH</p>' +
                '<p class="mb-1 small">Humidity: ' + day.main.humidity + ' %</p>' +
            '</div>';
        forecast.appendChild(card);
    }
    document.getElementById("forecastTitle").classList.remove("d-none");
}

document.getElementById("searchForm").addEventListener("submit", getUserInput);
showSearchHistory();
