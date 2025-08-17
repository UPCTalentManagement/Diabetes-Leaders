// leaderboard.js
document.addEventListener('DOMContentLoaded', () => {
    // --- CONFIGURATION ---
    const GAS_URL = 'https://script.google.com/macros/s/AKfycbxXgoVSaxb9shG1kiQVyQwCplgKx4nNSs-5BtSZ4tTx4xfGQBvP8oWc9HKEwXsXVr4/exec'; // <-- PASTE YOUR URL HERE
    const REFRESH_INTERVAL_MS = 15000; // Refresh data every 15 seconds

    // --- DOM ELEMENTS ---
    const topScoreEl = document.getElementById('top-score');
    const fastestTimeEl = document.getElementById('fastest-time');
    const totalPointsEl = document.getElementById('total-points');
    const leaderboardBody = document.getElementById('leaderboard-body');
    const lastUpdatedEl = document.getElementById('last-updated-time');
    const chartCanvas = document.getElementById('scoreChart').getContext('2d');
    
    let scoreChart = null; // To hold the chart instance

    // --- MAIN DATA FETCH AND RENDER ---
    async function fetchAndDisplayData() {
        try {
            const response = await fetch(`${GAS_URL}?action=getLeaderboardData`);
            if (!response.ok) throw new Error('Failed to fetch data');
            const data = await response.json();
            
            // Sort data by score (descending)
            const sortedData = data.sort((a, b) => b.score - a.score);

            updateAnalytics(sortedData);
            updateTable(sortedData);
            renderChart(sortedData);
            
            lastUpdatedEl.textContent = new Date().toLocaleTimeString();

        } catch (error) {
            console.error("Error fetching leaderboard data:", error);
            leaderboardBody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:red;">Could not load data.</td></tr>`;
        }
    }

    // --- UPDATE UI COMPONENTS ---
    function updateAnalytics(data) {
        // Calculate Top Score
        const topScore = Math.max(...data.map(item => item.score), 0);
        topScoreEl.textContent = topScore;
        
        // Calculate Total Points
        const totalPoints = data.reduce((sum, item) => sum + item.score, 0);
        totalPointsEl.textContent = totalPoints;
        
        // Find Fastest Time
        // const completedTimes = data.filter(item => item.time !== '--').map(item => item.time);
        // const fastestTime = completedTimes.length > 0 ? completedTimes.sort()[0] : '--';
        // fastestTimeEl.textContent = new Date(fastestTime).toLocaleTimeString();
    }

    function updateTable(data) {
        leaderboardBody.innerHTML = ''; // Clear existing table
        if (data.length === 0) {
            leaderboardBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No data available yet.</td></tr>`;
            return;
        }

        data.forEach((item, index) => {
            const rank = index + 1;
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${rank === 1 ? '🥇' : rank}</td>
                <td>${item.group}</td>
                <td>${item.score}</td>
                
            `;
            leaderboardBody.appendChild(row);
        });
    }// <td>${new Date(item.time).toLocaleTimeString()}</td>

    function renderChart(data) {
        // Prepare data for the chart
        const labels = data.map(item => item.group);
        const scores = data.map(item => item.score);

        // Destroy old chart instance before creating a new one to prevent flickering
        if (scoreChart) {
            scoreChart.destroy();
        }
        
        scoreChart = new Chart(chartCanvas, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Group Scores',
                    data: scores,
                    backgroundColor: 'rgba(0, 123, 255, 0.6)',
                    borderColor: 'rgba(0, 123, 255, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Points'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }
    
    // --- INITIALIZE ---
    fetchAndDisplayData(); // Initial fetch
    setInterval(fetchAndDisplayData, REFRESH_INTERVAL_MS); // Set up auto-refresh
});