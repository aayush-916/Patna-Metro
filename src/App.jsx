import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

// --- Helper Components ---

// Icon for the search button
const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"></circle>
        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
);

// Icon for the route path
const ArrowDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="route-path-icon">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <polyline points="19 12 12 19 5 12"></polyline>
    </svg>
);


// --- Main App Component ---

function App() {
    // --- State Management ---
    const [fromStation, setFromStation] = useState('');
    const [toStation, setToStation] = useState('');
    const [fromSuggestions, setFromSuggestions] = useState([]);
    const [toSuggestions, setToSuggestions] = useState([]);
    const [routeData, setRouteData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // --- Data ---
    // A static list of all station names for the autosuggestion feature.
    const allStations = [
        "Danapur Cantonment", "Saguna More", "RPS More", "Patliputra",
        "Rukanpura", "Raja Bazar", "Patna Zoo", "Vikas Bhawan",
        "Vidyut Bhawan", "Patna Junction", "Mithapur", "Ramkrishna Nagar",
        "Jaganpur", "Khemni Chak", "New ISBT", "Zero Mile", "Bhoothnath",
        "Malahi Pakri", "Rajendra Nagar", "Moin Ul Haq Stadium",
        "Patna University", "PMCH", "Gandhi Maidan", "Akashvani"
    ];

    // --- Handlers ---

    /**
     * Handles input changes and updates suggestions.
     * @param {string} value - The input value.
     * @param {function} setStation - The state setter for the station.
     * @param {function} setSuggestions - The state setter for the suggestions.
     */
    const handleInputChange = (value, setStation, setSuggestions) => {
        setStation(value);
        if (value.length > 0) {
            const filteredSuggestions = allStations.filter(station =>
                station.toLowerCase().includes(value.toLowerCase())
            );
            setSuggestions(filteredSuggestions);
        } else {
            setSuggestions([]);
        }
    };

    /**
     * Handles selecting a suggestion from the list.
     * @param {string} station - The selected station name.
     * @param {function} setStation - The state setter for the station.
     * @param {function} setSuggestions - The state setter for the suggestions.
     */
    const handleSuggestionClick = (station, setStation, setSuggestions) => {
        setStation(station);
        setSuggestions([]);
    };

    /**
     * Fetches route data from the hosted API.
     */
    const fetchRoute = useCallback(async () => {
        if (!fromStation || !toStation) {
            setError('Please select both "From" and "To" stations.');
            return;
        }
        if (fromStation === toStation) {
            setError('"From" and "To" stations cannot be the same.');
            return;
        }

        setIsLoading(true);
        setError('');
        setRouteData(null);

        const apiUrl = `https://patna-metro-api.onrender.com/api/route?from=${encodeURIComponent(fromStation)}&to=${encodeURIComponent(toStation)}`;

        try {
            const response = await fetch(apiUrl);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Something went wrong!');
            }
            const data = await response.json();
            setRouteData(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [fromStation, toStation]);


    // --- Render ---
    return (
        <div className="App">
            <header className="app-header">
                <h1>Patna Metro Navigator</h1>
                <p>Your guide to the city's future lifeline</p>
            </header>

            <main className="main-content">
                <div className="search-container">
                    <div className="input-group">
                        <label htmlFor="from">From</label>
                        <input
                            type="text"
                            id="from"
                            value={fromStation}
                            onChange={(e) => handleInputChange(e.target.value, setFromStation, setFromSuggestions)}
                            placeholder="Enter starting station"
                            autoComplete="off"
                        />
                        {fromSuggestions.length > 0 && (
                            <ul className="suggestions-list">
                                {fromSuggestions.map((station, index) => (
                                    <li key={index} onClick={() => handleSuggestionClick(station, setFromStation, setFromSuggestions)}>
                                        {station}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="input-group">
                        <label htmlFor="to">To</label>
                        <input
                            type="text"
                            id="to"
                            value={toStation}
                            onChange={(e) => handleInputChange(e.target.value, setToStation, setToSuggestions)}
                            placeholder="Enter destination station"
                            autoComplete="off"
                        />
                        {toSuggestions.length > 0 && (
                            <ul className="suggestions-list">
                                {toSuggestions.map((station, index) => (
                                    <li key={index} onClick={() => handleSuggestionClick(station, setToStation, setToSuggestions)}>
                                        {station}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <button className="search-button" onClick={fetchRoute} disabled={isLoading}>
                        {isLoading ? <div className="loader"></div> : <SearchIcon />}
                        <span>Search Route</span>
                    </button>
                </div>

                {error && <div className="error-message">{error}</div>}

                {routeData && (
                    <div className="results-container">
                        <h2>Your Journey Details</h2>
                        <div className="results-grid">
                            <div className="result-card">
                                <h3>Stations</h3>
                                <p>{routeData.numberOfStations}</p>
                            </div>
                             <div className="result-card">
                                <h3>Time</h3>
                                <p>~{routeData.estimatedTimeMinutes} min</p>
                            </div>
                             <div className="result-card">
                                <h3>Price</h3>
                                <p>₹{routeData.estimatedPriceINR}</p>
                            </div>
                             <div className="result-card">
                                <h3>Interchanges</h3>
                                <p>{routeData.numberOfInterchanges}</p>
                            </div>
                        </div>

                        {routeData.changeAt && (
                            <div className="interchange-info">
                                <p>Change at: <strong>{routeData.changeAt}</strong></p>
                            </div>
                        )}

                        <div className="route-path">
                            <h3>Route Path</h3>
                            <ul>
                                {routeData.route.map((station, index) => (
                                    <React.Fragment key={index}>
                                        <li className={station === routeData.changeAt ? 'interchange-station' : ''}>
                                            {station}
                                        </li>
                                        {index < routeData.route.length - 1 && <ArrowDownIcon />}
                                    </React.Fragment>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default App;
