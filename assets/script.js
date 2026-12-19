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
    setLoading(true);

    fetch(requestURL)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            setLoading(false);
            //The API sends back cod "200" when it finds the city
            if (data.cod !== "200") {
                document.getElementById("error").textContent = "City not found. Check the spelling and try again.";
                return;
            }
            displayWeather(data);
            addToLocalStorage(data.city.name);
            showSearchHistory();
            document.getElementById("city").value = "";
        })
        .catch(function () {
            setLoading(false);
            document.getElementById("error").textContent = "Couldn't reach the weather service. Try again in a minute.";
        });
}

//Shows a spinner on the search button while the weather loads
function setLoading(isLoading) {
    var searchBtn = document.getElementById("searchBtn");
    searchBtn.disabled = isLoading;
    if (isLoading) {
        searchBtn.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Searching...';
    } else {
        searchBtn.textContent = "Search";
    }
}

//Turns a date into something like "Sat, Dec 20"
function formatDate(date) {
    return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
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

    //Only show the title and clear button when there are saved cities
    document.getElementById("historyTitle").classList.toggle("d-none", cities.length === 0);
    document.getElementById("clearHistory").classList.toggle("d-none", cities.length === 0);

    for (var i = 0; i < cities.length; i++) {
        var button = document.createElement("button");
        button.className = "btn btn-light history-btn w-100 mb-2";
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
    document.getElementById("date").textContent = formatDate(new Date());
    document.getElementById("icon").src = "https://openweathermap.org/img/wn/" + today.weather[0].icon + "@2x.png";
    document.getElementById("icon").alt = today.weather[0].description;
    document.getElementById("bigTemp").textContent = Math.round(today.main.temp) + "°";
    document.getElementById("description").textContent = today.weather[0].description;
    document.getElementById("temp").textContent = "Feels Like: " + Math.round(today.main.feels_like) + " °F";
    document.getElementById("wind").textContent = "Wind: " + Math.round(today.wind.speed) + " MPH";
    document.getElementById("humidity").textContent = "Humidity: " + today.main.humidity + " %";
    document.getElementById("welcome").classList.add("d-none");
    showCard(document.getElementById("current"));

    //Next 5 days. The API gives a reading every 3 hours, so every 8th reading is one day later.
    var forecast = document.getElementById("forecast");
    forecast.innerHTML = "";

    for (var i = 7; i < data.list.length; i += 8) {
        var day = data.list[i];
        var date = formatDate(new Date(day.dt * 1000));

        var card = document.createElement("div");
        card.className = "col-6 col-lg";
        card.innerHTML =
            '<div class="rounded p-3 h-100 text-center weatherWhat forecast-card">' +
                '<h4 class="h6">' + date + '</h4>' +
                '<img src="https://openweathermap.org/img/wn/' + day.weather[0].icon + '@2x.png" alt="' + day.weather[0].description + '" width="56" height="56">' +
                '<p class="mb-1 fs-5 fw-bold">' + Math.round(day.main.temp) + ' °F</p>' +
                '<p class="mb-1 small">Wind: ' + Math.round(day.wind.speed) + ' MPH</p>' +
                '<p class="mb-1 small">Humidity: ' + day.main.humidity + ' %</p>' +
            '</div>';
        forecast.appendChild(card);
        showCard(card);
    }
    document.getElementById("forecastTitle").classList.remove("d-none");
}

//Fades a card in so new results don't just pop onto the screen
function showCard(card) {
    card.classList.remove("d-none", "fade-in");
    void card.offsetWidth;
    card.classList.add("fade-in");
}

//Deletes the saved cities
function clearHistory() {
    localStorage.removeItem("citySearched");
    showSearchHistory();
}

document.getElementById("searchForm").addEventListener("submit", getUserInput);
document.getElementById("clearHistory").addEventListener("click", clearHistory);
showSearchHistory();
