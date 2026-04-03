// Data Storage
let rides = JSON.parse(localStorage.getItem('cyclingRides')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Set default date to today
    document.getElementById('date').valueAsDate = new Date();
    
    // Event listeners
    document.getElementById('ride-form').addEventListener('submit', handleFormSubmit);
    document.getElementById('search').addEventListener('input', handleSearch);
    document.getElementById('export-btn').addEventListener('click', exportData);
    document.getElementById('clear-all-btn').addEventListener('click', clearAllData);
    
    // Initial render
    updateAllStats();
    renderRidesTable();
}

// Form Submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    const date = document.getElementById('date').value;
    const distance = parseFloat(document.getElementById('distance').value);
    
    // Parse time from separate inputs (empty = 0)
    const hours = parseInt(document.getElementById('hours').value) || 0;
    const minutes = parseInt(document.getElementById('minutes').value) || 0;
    const seconds = parseInt(document.getElementById('seconds').value) || 0;
    const totalMinutes = hours * 60 + minutes + seconds / 60;
    const timeStr = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    // Validate time
    if (totalMinutes === 0) {
        alert('Please enter a valid time for your ride');
        return;
    }
    
    // Calculate stats
    const avgSpeed = distance / (totalMinutes / 60);
    const paceMinPerKm = totalMinutes / distance;
    
    const ride = {
        id: Date.now(),
        date,
        distance: parseFloat(distance.toFixed(2)),
        totalMinutes: parseFloat(totalMinutes.toFixed(2)),
        avgSpeed: parseFloat(avgSpeed.toFixed(2)),
        paceMinPerKm: parseFloat(paceMinPerKm.toFixed(2))
    };
    
    rides.push(ride);
    rides.sort((a, b) => new Date(b.date) - new Date(a.date));
    saveData();
    
    // Reset form
    e.target.reset();
    document.getElementById('date').valueAsDate = new Date();
    
    // Update UI
    updateAllStats();
    renderRidesTable();
    
    // Show success feedback
    showNotification('Ride added successfully! 🚴');
}

// Delete Ride
function deleteRide(id) {
    if (confirm('Are you sure you want to delete this ride?')) {
        rides = rides.filter(ride => ride.id !== id);
        saveData();
        updateAllStats();
        renderRidesTable();
        showNotification('Ride deleted', 'danger');
    }
}

// Calculate All Stats
function updateAllStats() {
    if (rides.length === 0) {
        setEmptyStats();
        return;
    }
    
    // Overall stats
    const totalRides = rides.length;
    const totalDistance = rides.reduce((sum, ride) => sum + ride.distance, 0);
    const totalTime = rides.reduce((sum, ride) => sum + ride.totalMinutes, 0);
    const avgSpeed = totalDistance / (totalTime / 60);
    const avgDistance = totalDistance / totalRides;
    const longestRide = Math.max(...rides.map(r => r.distance));
    const fastestSpeed = Math.max(...rides.map(r => r.avgSpeed));
    
    // Time period stats
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);
    
    const weekRides = rides.filter(r => new Date(r.date) >= weekAgo);
    const monthRides = rides.filter(r => new Date(r.date) >= monthStart);
    const yearRides = rides.filter(r => new Date(r.date) >= yearStart);
    
    // Update DOM
    document.getElementById('total-rides').textContent = totalRides;
    document.getElementById('total-distance').textContent = totalDistance.toFixed(1);
    document.getElementById('total-time').textContent = formatMinutesToHM(totalTime);
    document.getElementById('avg-speed').textContent = avgSpeed.toFixed(2);
    document.getElementById('avg-distance').textContent = avgDistance.toFixed(2);
    document.getElementById('longest-ride').textContent = longestRide.toFixed(1);
    document.getElementById('fastest-speed').textContent = fastestSpeed.toFixed(2);
    document.getElementById('rides-this-month').textContent = monthRides.length;
    
    // Period stats
    updatePeriodStats('week', weekRides);
    updatePeriodStats('month', monthRides);
    updatePeriodStats('year', yearRides);
    
    // Personal records
    updatePersonalRecords();
    
    // Charts
    updateCharts();
}

function updatePeriodStats(period, periodRides) {
    if (periodRides.length === 0) {
        document.getElementById(`${period}-rides`).textContent = '0';
        document.getElementById(`${period}-distance`).textContent = '0 km';
        document.getElementById(`${period}-speed`).textContent = '0 km/h';
        return;
    }
    
    const distance = periodRides.reduce((sum, r) => sum + r.distance, 0);
    const time = periodRides.reduce((sum, r) => sum + r.totalMinutes, 0);
    const avgSpeed = distance / (time / 60);
    
    document.getElementById(`${period}-rides`).textContent = periodRides.length;
    document.getElementById(`${period}-distance`).textContent = distance.toFixed(1) + ' km';
    document.getElementById(`${period}-speed`).textContent = avgSpeed.toFixed(2) + ' km/h';
}

function updatePersonalRecords() {
    if (rides.length === 0) {
        document.getElementById('record-longest-distance').textContent = '-';
        document.getElementById('record-longest-date').textContent = '-';
        document.getElementById('record-fastest-speed').textContent = '-';
        document.getElementById('record-fastest-date').textContent = '-';
        document.getElementById('record-longest-time').textContent = '-';
        document.getElementById('record-longest-time-date').textContent = '-';
        document.getElementById('record-most-rides-week').textContent = '-';
        document.getElementById('record-most-rides-week-date').textContent = '-';
        return;
    }
    
    // Longest distance
    const longestRide = rides.reduce((max, r) => r.distance > max.distance ? r : max);
    document.getElementById('record-longest-distance').textContent = longestRide.distance.toFixed(1) + ' km';
    document.getElementById('record-longest-date').textContent = formatDate(longestRide.date);
    
    // Fastest speed
    const fastestRide = rides.reduce((max, r) => r.avgSpeed > max.avgSpeed ? r : max);
    document.getElementById('record-fastest-speed').textContent = fastestRide.avgSpeed.toFixed(2) + ' km/h';
    document.getElementById('record-fastest-date').textContent = formatDate(fastestRide.date);
    
    // Longest time
    const longestTime = rides.reduce((max, r) => r.totalMinutes > max.totalMinutes ? r : max);
    document.getElementById('record-longest-time').textContent = formatMinutesToHMS(longestTime.totalMinutes);
    document.getElementById('record-longest-time-date').textContent = formatDate(longestTime.date);
    
    // Most rides in a week
    const weekCounts = {};
    rides.forEach(ride => {
        const weekKey = getWeekKey(new Date(ride.date));
        weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1;
    });
    
    const maxWeek = Object.entries(weekCounts).reduce((max, [week, count]) => 
        count > max.count ? { week, count } : max, { week: '', count: 0 });
    
    document.getElementById('record-most-rides-week').textContent = maxWeek.count + ' rides';
    document.getElementById('record-most-rides-week-date').textContent = maxWeek.week || '-';
}

// Charts
let charts = {};

function updateCharts() {
    // Destroy existing charts
    Object.values(charts).forEach(chart => chart.destroy());
    charts = {};
    
    if (rides.length === 0) return;
    
    // Distance over time chart
    const sortedRides = [...rides].sort((a, b) => new Date(a.date) - new Date(b.date));
    const dates = sortedRides.map(r => formatDate(r.date));
    const distances = sortedRides.map(r => r.distance);
    
    charts.distance = new Chart(document.getElementById('distance-chart'), {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Distance (km)',
                data: distances,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#6366f1'
            }]
        },
        options: getChartOptions('Distance (km)')
    });
    
    // Speed trend chart
    const speeds = sortedRides.map(r => r.avgSpeed);
    
    charts.speed = new Chart(document.getElementById('speed-chart'), {
        type: 'line',
        data: {
            labels: dates,
            datasets: [{
                label: 'Avg Speed (km/h)',
                data: speeds,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#10b981'
            }]
        },
        options: getChartOptions('Speed (km/h)')
    });
    
    // Monthly summary chart
    const monthlyData = {};
    rides.forEach(ride => {
        const month = ride.date.substring(0, 7); // YYYY-MM
        if (!monthlyData[month]) {
            monthlyData[month] = { distance: 0, rides: 0 };
        }
        monthlyData[month].distance += ride.distance;
        monthlyData[month].rides += 1;
    });
    
    const months = Object.keys(monthlyData).sort();
    const monthlyDistances = months.map(m => monthlyData[m].distance);
    const monthlyRides = months.map(m => monthlyData[m].rides);
    
    charts.monthly = new Chart(document.getElementById('monthly-chart'), {
        type: 'bar',
        data: {
            labels: months.map(m => formatMonth(m)),
            datasets: [{
                label: 'Distance (km)',
                data: monthlyDistances,
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderColor: '#6366f1',
                borderWidth: 2,
                yAxisID: 'y'
            }, {
                label: 'Number of Rides',
                data: monthlyRides,
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderColor: '#10b981',
                borderWidth: 2,
                yAxisID: 'y1'
            }]
        },
        options: {
            ...getChartOptions('Monthly Summary'),
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(51, 65, 85, 0.5)' },
                    title: { display: true, text: 'Distance (km)', color: '#cbd5e1' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    ticks: { color: '#cbd5e1' },
                    grid: { drawOnChartArea: false },
                    title: { display: true, text: 'Rides', color: '#cbd5e1' }
                },
                x: {
                    ticks: { color: '#cbd5e1' },
                    grid: { color: 'rgba(51, 65, 85, 0.5)' }
                }
            }
        }
    });
    
    // Duration distribution chart
    const durationRanges = {
        '0-30 min': 0,
        '30-60 min': 0,
        '1-2 hrs': 0,
        '2-3 hrs': 0,
        '3+ hrs': 0
    };
    
    rides.forEach(ride => {
        const mins = ride.totalMinutes;
        if (mins < 30) durationRanges['0-30 min']++;
        else if (mins < 60) durationRanges['30-60 min']++;
        else if (mins < 120) durationRanges['1-2 hrs']++;
        else if (mins < 180) durationRanges['2-3 hrs']++;
        else durationRanges['3+ hrs']++;
    });
    
    charts.duration = new Chart(document.getElementById('duration-chart'), {
        type: 'doughnut',
        data: {
            labels: Object.keys(durationRanges),
            datasets: [{
                data: Object.values(durationRanges),
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(251, 191, 36, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(168, 85, 247, 0.8)'
                ],
                borderColor: '#1e293b',
                borderWidth: 3
            }]
        },
        options: {
            ...getChartOptions('Duration Distribution'),
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#cbd5e1', padding: 15, font: { size: 12 } }
                }
            }
        }
    });
}

function getChartOptions(title) {
    return {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                display: true,
                labels: { color: '#cbd5e1', font: { size: 12 } }
            },
            title: {
                display: false
            }
        },
        scales: {
            y: {
                ticks: { color: '#cbd5e1' },
                grid: { color: 'rgba(51, 65, 85, 0.5)' }
            },
            x: {
                ticks: { color: '#cbd5e1', maxRotation: 45, minRotation: 45 },
                grid: { color: 'rgba(51, 65, 85, 0.5)' }
            }
        }
    };
}

// Render Table
function renderRidesTable(filteredRides = null) {
    const tbody = document.getElementById('rides-tbody');
    const ridesToRender = filteredRides || rides;
    
    if (ridesToRender.length === 0) {
        tbody.innerHTML = '<tr class="empty-state"><td colspan="6">No rides found</td></tr>';
        return;
    }
    
    tbody.innerHTML = ridesToRender.map(ride => `
        <tr>
            <td>${formatDate(ride.date)}</td>
            <td>${ride.distance.toFixed(2)}</td>
            <td>${formatMinutesToHMS(ride.totalMinutes)}</td>
            <td>${ride.avgSpeed.toFixed(2)}</td>
            <td>${formatPace(ride.paceMinPerKm)}</td>
            <td>
                <button class="btn-delete" onclick="deleteRide(${ride.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Search
function handleSearch(e) {
    const searchTerm = e.target.value.toLowerCase();
    const filtered = rides.filter(ride => 
        ride.date.includes(searchTerm) ||
        ride.distance.toString().includes(searchTerm) ||
        formatMinutesToHMS(ride.totalMinutes).includes(searchTerm)
    );
    renderRidesTable(filtered);
}

// Export Data
function exportData() {
    if (rides.length === 0) {
        alert('No data to export');
        return;
    }
    
    const csv = [
        ['Date', 'Distance (km)', 'Time', 'Avg Speed (km/h)', 'Pace (min/km)'],
        ...rides.map(ride => [
            ride.date,
            ride.distance,
            formatMinutesToHMS(ride.totalMinutes),
            ride.avgSpeed,
            formatPace(ride.paceMinPerKm)
        ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cycling-stats-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported successfully! 📊');
}

// Clear All Data
function clearAllData() {
    if (confirm('Are you sure you want to delete ALL rides? This cannot be undone!')) {
        if (confirm('Really sure? This will permanently delete all your cycling data!')) {
            rides = [];
            saveData();
            updateAllStats();
            renderRidesTable();
            showNotification('All data cleared', 'danger');
        }
    }
}

// Utility Functions
function saveData() {
    // More efficient storage: only store essential data, recalculate time string on load
    const compactRides = rides.map(r => ({
        id: r.id,
        date: r.date,
        distance: r.distance,
        totalMinutes: r.totalMinutes,
        avgSpeed: r.avgSpeed,
        paceMinPerKm: r.paceMinPerKm
    }));
    localStorage.setItem('cyclingRides', JSON.stringify(compactRides));
}

function setEmptyStats() {
    document.getElementById('total-rides').textContent = '0';
    document.getElementById('total-distance').textContent = '0';
    document.getElementById('total-time').textContent = '0h 0m';
    document.getElementById('avg-speed').textContent = '0';
    document.getElementById('avg-distance').textContent = '0';
    document.getElementById('longest-ride').textContent = '0';
    document.getElementById('fastest-speed').textContent = '0';
    document.getElementById('rides-this-month').textContent = '0';
    
    ['week', 'month', 'year'].forEach(period => {
        document.getElementById(`${period}-rides`).textContent = '0';
        document.getElementById(`${period}-distance`).textContent = '0 km';
        document.getElementById(`${period}-speed`).textContent = '0 km/h';
    });
    
    updatePersonalRecords();
}

function formatMinutesToHM(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = Math.floor(minutes % 60);
    return `${hours}h ${mins}m`;
}

function formatMinutesToHMS(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);
    const seconds = Math.floor((totalMinutes % 1) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function formatPace(paceMinPerKm) {
    const mins = Math.floor(paceMinPerKm);
    const secs = Math.floor((paceMinPerKm - mins) * 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatMonth(monthStr) {
    const [year, month] = monthStr.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

function getWeekKey(date) {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date - startOfYear) / (24 * 60 * 60 * 1000));
    const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7);
    return `Week ${weekNumber}, ${date.getFullYear()}`;
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${type === 'danger' ? '#ef4444' : '#10b981'};
        color: white;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);
