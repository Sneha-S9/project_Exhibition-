// aids.js
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initApp();
});

function initApp() {
    // Set up event listeners
    setupEventListeners();
    
    // Load sample data
    loadSampleData();
    
    // Show public view by default
    showView('public');
}

function setupEventListeners() {
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const view = this.getAttribute('data-view');
            if (view) {
                showView(view);
            }
        });
    });
    
    // View toggles
    document.getElementById('map-toggle').addEventListener('click', function() {
        setActiveToggle(this, 'map');
    });
    
    document.getElementById('list-toggle').addEventListener('click', function() {
        setActiveToggle(this, 'list');
    });
    
    // Modal controls
    document.getElementById('report-btn').addEventListener('click', function() {
        showModal('report');
    });
    
    document.getElementById('login-btn').addEventListener('click', function() {
        showModal('login');
    });
    
    document.getElementById('login-submit').addEventListener('click', function() {
        simulateLogin();
    });
    
    document.getElementById('report-submit').addEventListener('click', function() {
        submitReport();
    });
    
    // Modal close buttons
    document.getElementById('login-close').addEventListener('click', function() {
        hideModal('login');
    });
    
    document.getElementById('report-close').addEventListener('click', function() {
        hideModal('report');
    });
    
    // Alert close button
    document.getElementById('alert-close').addEventListener('click', function() {
        document.getElementById('alert-banner').style.display = 'none';
    });
    
    // Heatmap toggle
    document.getElementById('heatmap-toggle').addEventListener('change', function() {
        toggleHeatmap(this.checked);
    });
}

function showView(viewName) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.add('hidden');
    });
    
    // Show the selected view
    document.getElementById(`${viewName}-view`).classList.remove('hidden');
    
    // Update navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    document.querySelector(`.nav-link[data-view="${viewName}"]`).classList.add('active');
    
    // If authorized view, check if user is logged in
    if (viewName === 'authorized' && !isLoggedIn()) {
        showModal('login');
        showView('public');
    }
}

function setActiveToggle(button, viewType) {
    // Remove active class from all toggle buttons
    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Add active class to clicked button
    button.classList.add('active');
    
    // Here you would switch between map and list views
    console.log(`Switched to ${viewType} view`);
}

function showModal(modalName) {
    document.getElementById(`${modalName}-modal`).style.display = 'flex';
}

function hideModal(modalName) {
    document.getElementById(`${modalName}-modal`).style.display = 'none';
}

function isLoggedIn() {
    // In a real app, this would check authentication status
    return localStorage.getItem('userLoggedIn') === 'true';
}

function simulateLogin() {
    const agency = document.getElementById('agency').value;
    const username = document.getElementById('username').value;
    
    if (!agency || !username) {
        alert('Please select an agency and enter a username');
        return;
    }
    
    // Simulate successful login
    localStorage.setItem('userLoggedIn', 'true');
    localStorage.setItem('userAgency', agency);
    localStorage.setItem('username', username);
    
    // Update UI
    document.getElementById('login-btn').style.display = 'none';
    document.getElementById('user-menu').style.display = 'block';
    document.getElementById('auth-link').style.display = 'block';
    
    // Hide login modal
    hideModal('login');
    
    // Show success message
    alert(`Login successful! Welcome, ${username} from ${agency}.`);
}

function submitReport() {
    const type = document.getElementById('incident-type').value;
    const priority = document.getElementById('priority').value;
    const location = document.getElementById('location').value;
    const description = document.getElementById('description').value;
    
    if (!type || !priority || !location || !description) {
        alert('Please fill all required fields');
        return;
    }
    
    // Create new incident
    const newIncident = {
        id: Date.now(),
        type: type,
        priority: priority,
        title: type.charAt(0).toUpperCase() + type.slice(1) + ' Emergency',
        location: location,
        time: 'Just now',
        description: description
    };
    
    // Save to local storage (in a real app, this would go to a server)
    let incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
    incidents.push(newIncident);
    localStorage.setItem('incidents', JSON.stringify(incidents));
    
    // Update UI
    addIncidentToMap(newIncident);
    addIncidentToList(newIncident);
    
    // Hide modal and reset form
    hideModal('report');
    document.querySelector('.report-form').reset();
    
    // Show confirmation
    alert('Incident report submitted! It will be reviewed by authorities.');
}

function loadSampleData() {
    // Sample incidents data
    const sampleIncidents = [
        {
            id: 1,
            type: 'medical',
            priority: 'high',
            title: 'Medical Emergency',
            location: 'Downtown',
            time: '15 min ago',
            description: 'Cardiac emergency requiring immediate response',
            coordinates: { top: '30%', left: '40%' }
        },
        {
            id: 2,
            type: 'accident',
            priority: 'medium',
            title: 'Traffic Accident',
            location: 'Main Street',
            time: '45 min ago',
            description: 'Two-car collision with minor injuries',
            coordinates: { top: '50%', left: '60%' }
        },
        {
            id: 3,
            type: 'fire',
            priority: 'high',
            title: 'Fire Hazard',
            location: 'Industrial Area',
            time: '1 hr ago',
            description: 'Warehouse fire with possible hazardous materials',
            coordinates: { top: '70%', left: '30%' }
        }
    ];
    
    // Load incidents from local storage or use sample data
    let incidents = JSON.parse(localStorage.getItem('incidents') || '[]');
    if (incidents.length === 0) {
        incidents = sampleIncidents;
        localStorage.setItem('incidents', JSON.stringify(incidents));
    }
    
    // Render incidents
    incidents.forEach(incident => {
        addIncidentToMap(incident);
        addIncidentToList(incident);
    });
}

function addIncidentToMap(incident) {
    const map = document.getElementById('map');
    const marker = document.createElement('div');
    
    marker.className = `incident-marker marker-${incident.type}`;
    marker.style.top = incident.coordinates?.top || `${Math.random() * 80 + 10}%`;
    marker.style.left = incident.coordinates?.left || `${Math.random() * 80 + 10}%`;
    marker.setAttribute('data-id', incident.id);
    
    // Set appropriate icon
    switch(incident.type) {
        case 'medical':
            marker.innerHTML = '<i class="fas fa-plus"></i>';
            marker.title = 'Medical Emergency';
            break;
        case 'accident':
            marker.innerHTML = '<i class="fas fa-car-crash"></i>';
            marker.title = 'Traffic Accident';
            break;
        case 'fire':
            marker.innerHTML = '<i class="fas fa-fire"></i>';
            marker.title = 'Fire Hazard';
            break;
    }
    
    // Add click event
    marker.addEventListener('click', () => {
        showIncidentDetails(incident);
    });
    
    map.appendChild(marker);
}

function addIncidentToList(incident) {
    const list = document.getElementById('incident-list');
    const item = document.createElement('div');
    
    item.className = `incident-item incident-${incident.type}`;
    item.innerHTML = `
        <div class="incident-header">
            <h4>${incident.title}</h4>
            <span class="priority-badge ${incident.priority}">${incident.priority}</span>
        </div>
        <p>${incident.location} • ${incident.time}</p>
    `;
    
    // Add click event
    item.addEventListener('click', () => {
        showIncidentDetails(incident);
    });
    
    list.appendChild(item);
}

function showIncidentDetails(incident) {
    alert(`Incident Details:\nType: ${incident.title}\nLocation: ${incident.location}\nTime: ${incident.time}\nPriority: ${incident.priority}\n\n${incident.description}`);
}

function toggleHeatmap(show) {
    // This would toggle a heatmap overlay on the map
    console.log(`Heatmap ${show ? 'enabled' : 'disabled'}`);
}