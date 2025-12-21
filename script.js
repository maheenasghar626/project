// DOM Elements
const themeSwitch = document.getElementById('theme-switch');
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    initializeNavigation();
    initializePageSpecificFunctions();
    checkVotingStatus();
    updateResults();
    
    // Check if user is logged in
    checkLoginStatus();
});

// Theme Toggle Functionality
function initializeTheme() {
    // Check for saved theme or prefer color scheme
    const savedTheme = localStorage.getItem('theme') || 
                      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    
    // Apply the theme
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        updateThemeButton('light');
    } else {
        document.body.classList.remove('dark-theme');
        updateThemeButton('dark');
    }
    
    // Add event listener to theme switch button
    if (themeSwitch) {
        themeSwitch.addEventListener('click', toggleTheme);
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    
    if (document.body.classList.contains('dark-theme')) {
        localStorage.setItem('theme', 'dark');
        updateThemeButton('light');
    } else {
        localStorage.setItem('theme', 'light');
        updateThemeButton('dark');
    }
}

function updateThemeButton(targetTheme) {
    if (!themeSwitch) return;
    
    const icon = themeSwitch.querySelector('i');
    const text = themeSwitch.querySelector('span');
    
    if (targetTheme === 'dark') {
        icon.className = 'fas fa-moon';
        text.textContent = 'Dark Mode';
    } else {
        icon.className = 'fas fa-sun';
        text.textContent = 'Light Mode';
    }
}

// Navigation Functionality
function initializeNavigation() {
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
        
        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }
}

// Page Specific Initialization
function initializePageSpecificFunctions() {
    const currentPage = window.location.pathname.split('/').pop();
    
    // Always check voting status on every page
    checkVotingStatus();
    
    switch(currentPage) {
        case 'signup.html':
            initializeSignupPage();
            break;
        case 'login.html':
            initializeLoginPage();
            break;
        case 'voting.html':
            initializeVotingPage();
            // Additional check for voting page
            updateVotingStatusUI();
            break;
        case 'results.html':
            initializeResultsPage();
            break;
        case 'contact.html':
            initializeContactPage();
            break;
    }
}

// Signup Page Functions - FIXED CSS BUG
function initializeSignupPage() {
    const signupForm = document.getElementById('signup-form');
    const emailUsername = document.getElementById('email-username');
    const emailField = document.getElementById('email');
    const passwordField = document.getElementById('password');
    const togglePassword = document.getElementById('toggle-password');
    const confirmPassword = document.getElementById('confirm-password');
    
    // Update full email when username changes
    if (emailUsername && emailField) {
        emailUsername.addEventListener('input', function() {
            emailField.value = this.value + '@gmail.com';
        });
    }
    
    // Toggle password visibility - FIXED
    if (togglePassword && passwordField) {
        togglePassword.addEventListener('click', function() {
            const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordField.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }
    
    // Password strength indicator
    if (passwordField) {
        passwordField.addEventListener('input', checkPasswordStrength);
    }
    
    // Confirm password validation
    if (confirmPassword) {
        confirmPassword.addEventListener('input', validatePasswordMatch);
    }
    
    // Form submission
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
}

function checkPasswordStrength() {
    const password = document.getElementById('password').value;
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.getElementById('strength-text');
    
    if (!strengthBar || !strengthText) return;
    
    let strength = 0;
    let color = '#dc3545';
    let text = 'Weak';
    
    // Check password length
    if (password.length >= 8) strength += 25;
    
    // Check for lowercase letters
    if (/[a-z]/.test(password)) strength += 25;
    
    // Check for uppercase letters
    if (/[A-Z]/.test(password)) strength += 25;
    
    // Check for numbers
    if (/[0-9]/.test(password)) strength += 15;
    
    // Check for special characters
    if (/[^A-Za-z0-9]/.test(password)) strength += 10;
    
    // Determine strength level
    if (strength >= 80) {
        color = '#4caf50';
        text = 'Strong';
    } else if (strength >= 50) {
        color = '#ffc107';
        text = 'Medium';
    }
    
    // Update UI
    strengthBar.style.width = strength + '%';
    strengthBar.style.backgroundColor = color;
    
    strengthText.textContent = text;
    strengthText.style.color = color;
}

function validatePasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const confirmField = document.getElementById('confirm-password');
    
    if (confirmPassword && password !== confirmPassword) {
        confirmField.style.borderColor = '#dc3545';
        confirmField.style.boxShadow = '0 0 0 3px rgba(220, 53, 69, 0.2)';
    } else if (confirmPassword) {
        confirmField.style.borderColor = '#4caf50';
        confirmField.style.boxShadow = '0 0 0 3px rgba(76, 175, 80, 0.2)';
    }
}

async function handleSignup(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Validate passwords match
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error', 'form-message');
        return;
    }
    
    // Check if user already exists
    const users = await getUsers();
    const userExists = users.some(user => 
        user.studentId === data['student-id'] || user.email === data.email
    );
    
    if (userExists) {
        showMessage('User already exists with this Student ID or Email', 'error', 'form-message');
        return;
    }
    
    // Create new user object
    const newUser = {
        id: Date.now().toString(),
        studentId: data['student-id'],
        email: data.email,
        department: data.department,
        semester: data.semester,
        password: data.password,
        gender: data.gender,
        hasVoted: false,
        votedFor: null,
        createdAt: new Date().toISOString()
    };
    
    // Save user to database
    users.push(newUser);
    await saveUsers(users);
    
    // Save user session
    localStorage.setItem('currentUser', JSON.stringify({
        id: newUser.id,
        email: newUser.email,
        studentId: newUser.studentId,
        hasVoted: false
    }));
    
    showMessage('Account created successfully! Redirecting to voting page...', 'success', 'form-message');
    
    // Redirect to voting page after 2 seconds
    setTimeout(() => {
        window.location.href = 'voting.html';
    }, 2000);
}

// Login Page Functions
function initializeLoginPage() {
    const loginForm = document.getElementById('login-form');
    const toggleLoginPassword = document.getElementById('toggle-login-password');
    const loginPassword = document.getElementById('login-password');
    const logoutBtn = document.getElementById('logout-btn');
    
    // Toggle password visibility
    if (toggleLoginPassword && loginPassword) {
        toggleLoginPassword.addEventListener('click', function() {
            const type = loginPassword.getAttribute('type') === 'password' ? 'text' : 'password';
            loginPassword.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }
    
    // Form submission
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    
    // Validate credentials
    const users = await getUsers();
    const user = users.find(u => 
        u.email === data.email && u.password === data.password
    );
    
    if (user) {
        // Save user session
        localStorage.setItem('currentUser', JSON.stringify({
            id: user.id,
            email: user.email,
            studentId: user.studentId,
            hasVoted: user.hasVoted
        }));
        
        showMessage('Login successful! Redirecting...', 'success', 'login-message');
        
        // Redirect to voting page after 1 second
        setTimeout(() => {
            window.location.href = 'voting.html';
        }, 1000);
    } else {
        showMessage('Invalid email or password', 'error', 'login-message');
    }
}

// Voting Page Functions
function initializeVotingPage() {
    const voteButtons = document.querySelectorAll('.vote-button');
    const logoutBtnVoting = document.getElementById('logout-btn-voting');
    
    // Add click event to vote buttons
    voteButtons.forEach(button => {
        button.addEventListener('click', handleVote);
    });
    
    // Logout button
    if (logoutBtnVoting) {
        logoutBtnVoting.addEventListener('click', handleLogout);
    }
    
    // Check if user has already voted
    checkUserVoteStatus();
}

async function handleVote(e) {
    const button = e.currentTarget;
    const society = button.getAttribute('data-society');
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Check if user is logged in
    if (!currentUser) {
        showMessage('Please login to vote', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
    // Check if user has already voted
    if (currentUser.hasVoted) {
        showMessage('You have already voted', 'error');
        return;
    }
    
    // Check if voting is still open
    if (!isVotingOpen()) {
        showMessage('Voting has ended', 'error');
        return;
    }
    
    // Change button state
    button.classList.add('voting-in-progress');
    button.disabled = true;
    
    // Disable all other vote buttons
    document.querySelectorAll('.vote-button').forEach(btn => {
        if (btn !== button) {
            btn.disabled = true;
        }
    });
    
    // Show processing message
    button.querySelector('.button-text').textContent = 'Processing Vote...';
    
    // ENHANCED TRUCK ANIMATION
    animateVoteButtonEnhanced(button, society);
    
    // After animation, process the vote
    setTimeout(async () => {
        try {
            // Update user vote status first
            const users = await getUsers();
            const userIndex = users.findIndex(u => u.id === currentUser.id);
            
            if (userIndex !== -1) {
                users[userIndex].hasVoted = true;
                users[userIndex].votedFor = society;
                users[userIndex].votedAt = new Date().toISOString();
                await saveUsers(users);
                
                // Update current user in localStorage
                currentUser.hasVoted = true;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
                
                // Update vote count (ADD ONLY 1 VOTE)
                const votes = await getVotes();
                votes[society] = (votes[society] || 0) + 1; // ONLY +1
                await saveVotes(votes);
                
                // Update button to success state
                button.classList.remove('voting-in-progress');
                button.classList.add('vote-success');
                button.querySelector('.button-text').textContent = `Voted for ${getSocietyName(society)}`;
                
                // Update other buttons to show disabled state
                document.querySelectorAll('.vote-button').forEach(btn => {
                    if (btn !== button) {
                        btn.disabled = true;
                        btn.innerHTML = '<span class="button-text">Already Voted</span><span class="button-icon"><i class="fas fa-times"></i></span>';
                    }
                });
                
                // Update UI
                updateVotingStatusUI();
                showMessage(`Your vote for ${getSocietyName(society)} has been recorded!`, 'success');
                
                // Update results page if open
                if (typeof updateResults === 'function') {
                    updateResults();
                }
            }
        } catch (error) {
            console.error('Error processing vote:', error);
            showMessage('Error processing vote. Please try again.', 'error');
            button.classList.remove('voting-in-progress');
            button.disabled = false;
            button.querySelector('.button-text').textContent = `Vote for ${getSocietyName(society)}`;
            
            // Re-enable other buttons
            document.querySelectorAll('.vote-button').forEach(btn => {
                if (btn !== button) {
                    btn.disabled = false;
                }
            });
        }
    }, 3500); // Match animation duration
}

// ENHANCED TRUCK ANIMATION FUNCTION
function animateVoteButtonEnhanced(button, society) {
    const container = button.parentElement.querySelector('.vote-animation-container');
    
    // Clear any existing animation
    container.innerHTML = '';
    
    // Create enhanced vote box with glow effect
    const voteBox = document.createElement('div');
    voteBox.className = 'vote-box-enhanced';
    voteBox.innerHTML = '<i class="fas fa-vote-yea"></i>';
    voteBox.style.left = '50%';
    voteBox.style.top = '50%';
    voteBox.style.transform = 'translate(-50%, -50%) scale(1)';
    voteBox.style.boxShadow = '0 0 15px rgba(79, 195, 161, 0.8)';
    
    // Create enhanced truck with animation
    const truck = document.createElement('div');
    truck.className = 'vote-truck-enhanced';
    truck.innerHTML = '<i class="fas fa-truck-moving"></i>';
    truck.style.left = '-80px';
    truck.style.bottom = '10px';
    truck.style.opacity = '0';
    
    // Create road for truck
    const road = document.createElement('div');
    road.className = 'truck-road';
    road.style.bottom = '5px';
    road.style.height = '3px';
    road.style.width = '0%';
    road.style.left = '0';
    
    // Create destination box
    const destinationBox = document.createElement('div');
    destinationBox.className = 'destination-box';
    destinationBox.innerHTML = '<i class="fas fa-box-open"></i>';
    destinationBox.style.right = '15px';
    destinationBox.style.top = '50%';
    destinationBox.style.transform = 'translateY(-50%) scale(0)';
    
    // Add elements to container
    container.appendChild(road);
    container.appendChild(voteBox);
    container.appendChild(truck);
    container.appendChild(destinationBox);
    
    // Step 1: Vote box glows and shrinks (packing)
    setTimeout(() => {
        voteBox.style.transition = 'all 0.8s ease';
        voteBox.style.transform = 'translate(-50%, -50%) scale(0.5)';
        voteBox.style.boxShadow = '0 0 25px rgba(79, 195, 161, 1)';
    }, 300);
    
    // Step 2: Truck appears and road extends
    setTimeout(() => {
        truck.style.transition = 'opacity 0.5s ease';
        truck.style.opacity = '1';
        
        road.style.transition = 'width 0.8s ease';
        road.style.width = '100%';
    }, 1200);
    
    // Step 3: Vote box moves to truck (loading)
    setTimeout(() => {
        voteBox.style.transition = 'all 0.8s ease';
        voteBox.style.left = '30px';
        voteBox.style.top = '20px';
        voteBox.style.transform = 'scale(0.4)';
        
        // Truck vibrates when loading
        truck.style.animation = 'truckVibrate 0.3s 3';
    }, 2000);
    
    // Step 4: Truck travels to right with vote
    setTimeout(() => {
        voteBox.style.transition = 'all 1.2s ease';
        voteBox.style.left = 'calc(100% - 40px)';
        
        truck.style.transition = 'left 1.2s ease';
        truck.style.left = 'calc(100% - 60px)';
        
        // Destination box appears
        destinationBox.style.transition = 'transform 0.5s ease';
        destinationBox.style.transform = 'translateY(-50%) scale(1)';
    }, 2900);
    
    // Step 5: Vote disappears into destination box, truck leaves
    setTimeout(() => {
        voteBox.style.transition = 'all 0.5s ease';
        voteBox.style.opacity = '0';
        voteBox.style.transform = 'scale(0.2)';
        
        destinationBox.style.transition = 'all 0.5s ease';
        destinationBox.style.transform = 'translateY(-50%) scale(1.2)';
        destinationBox.style.backgroundColor = '#4CAF50';
        
        // Truck drives away
        setTimeout(() => {
            truck.style.transition = 'left 0.8s ease, opacity 0.5s ease';
            truck.style.left = 'calc(100% + 80px)';
            truck.style.opacity = '0';
        }, 300);
    }, 4200);
    
    // Step 6: Show success animation
    setTimeout(() => {
        destinationBox.style.transition = 'all 0.5s ease';
        destinationBox.style.transform = 'translateY(-50%) scale(1)';
        
        const success = document.createElement('div');
        success.className = 'vote-success-enhanced';
        success.innerHTML = '<i class="fas fa-check-circle"></i> VOTED!';
        success.style.right = '15px';
        success.style.top = '50%';
        success.style.transform = 'translateY(-50%) scale(0)';
        success.style.opacity = '0';
        
        container.appendChild(success);
        
        setTimeout(() => {
            success.style.transition = 'all 0.5s ease';
            success.style.opacity = '1';
            success.style.transform = 'translateY(-50%) scale(1)';
        }, 100);
        
        // Pulse effect
        setTimeout(() => {
            success.style.animation = 'pulseSuccess 1s 2';
        }, 600);
    }, 4700);
    
    // Clear animation elements after completion
    setTimeout(() => {
        container.innerHTML = '';
    }, 6000);
}

function getSocietyName(societyCode) {
    const societies = {
        'arts': 'Arts Society',
        'science': 'Science Society',
        'community': 'Community Service Society',
        'literacy': 'Literacy Society'
    };
    
    return societies[societyCode] || societyCode;
}

// Results Page Functions
function initializeResultsPage() {
    updateResults();
}

async function updateResults() {
    const votes = await getVotes();
    const totalVotes = calculateTotalVotes(votes);
    
    // Update total votes display - RESET TO 0
    const totalVotesElement = document.getElementById('total-votes');
    if (totalVotesElement) {
        totalVotesElement.textContent = totalVotes;
    }
    
    // Update current leader - REMOVED "IT"
    const currentLeaderElement = document.getElementById('current-leader');
    if (currentLeaderElement) {
        const leader = getCurrentLeader(votes);
        if (leader.name && leader.votes > 0) {
            currentLeaderElement.textContent = leader.name;
            currentLeaderElement.style.color = getSocietyColor(leader.name);
            currentLeaderElement.style.fontWeight = 'bold';
        } else {
            currentLeaderElement.textContent = 'No votes yet';
            currentLeaderElement.style.color = '';
            currentLeaderElement.style.fontWeight = 'normal';
        }
    }
    
    // Update summary
    const votesCastElement = document.getElementById('summary-votes-cast');
    if (votesCastElement) {
        votesCastElement.textContent = totalVotes;
    }
    
    // Update results table
    updateResultsTable(votes, totalVotes);
    
    // Update pie chart
    updatePieChart(votes, totalVotes);
    
    // Update winner announcement - REMOVED "IT"
    updateWinnerAnnouncement(votes);
}

function calculateTotalVotes(votes) {
    // FIXED: Calculate total correctly from all societies
    return Object.values(votes).reduce((sum, count) => sum + (Number(count) || 0), 0);
}

function getCurrentLeader(votes) {
    let leader = { name: '', votes: 0 };
    
    for (const [society, count] of Object.entries(votes)) {
        const voteCount = Number(count) || 0;
        if (voteCount > leader.votes) {
            leader = { 
                name: getSocietyName(society), 
                votes: voteCount 
            };
        } else if (voteCount === leader.votes && voteCount > 0 && leader.name) {
            // Handle tie by showing both names
            if (!leader.name.includes(' & ')) {
                leader.name = `${leader.name} & ${getSocietyName(society)}`;
            } else {
                leader.name += `, ${getSocietyName(society)}`;
            }
        }
    }
    
    return leader;
}

function getSocietyColor(societyName) {
    const colors = {
        'Arts Society': '#FF6B6B',
        'Science Society': '#4ECDC4',
        'Community Service Society': '#FFD166',
        'Literacy Society': '#06D6A0'
    };
    
    // Handle ties
    if (societyName.includes(' & ') || societyName.includes(', ')) {
        return '#4a6fa5'; // Default color for ties
    }
    
    return colors[societyName] || '#4a6fa5';
}

function updateResultsTable(votes, totalVotes) {
    const tableBody = document.getElementById('results-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    const societies = [
        { code: 'arts', name: 'Arts Society', color: '#FF6B6B' },
        { code: 'science', name: 'Science Society', color: '#4ECDC4' },
        { code: 'community', name: 'Community Service Society', color: '#FFD166' },
        { code: 'literacy', name: 'Literacy Society', color: '#06D6A0' }
    ];
    
    societies.forEach(society => {
        const voteCount = Number(votes[society.code]) || 0;
        const percentage = totalVotes > 0 ? ((voteCount / totalVotes) * 100).toFixed(1) : 0;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="legend-item">
                    <div class="legend-color" style="background-color: ${society.color}"></div>
                    ${society.name}
                </div>
            </td>
            <td>${voteCount}</td>
            <td>${percentage}%</td>
            <td>
                <span class="${voteCount > 0 ? 'active-status' : ''}">
                    ${voteCount > 0 ? 'Active' : 'No votes'}
                </span>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

function updatePieChart(votes, totalVotes) {
    const ctx = document.getElementById('results-chart');
    if (!ctx) return;
    
    // Destroy existing chart if it exists
    if (window.resultsChart) {
        window.resultsChart.destroy();
    }
    
    const societies = [
        { code: 'arts', name: 'Arts Society', color: '#FF6B6B' },
        { code: 'science', name: 'Science Society', color: '#4ECDC4' },
        { code: 'community', name: 'Community Service Society', color: '#FFD166' },
        { code: 'literacy', name: 'Literacy Society', color: '#06D6A0' }
    ];
    
    const labels = societies.map(s => s.name);
    const data = societies.map(s => Number(votes[s.code]) || 0);
    const colors = societies.map(s => s.color);
    
    // Create legend
    const legendContainer = document.getElementById('chart-legend');
    if (legendContainer) {
        legendContainer.innerHTML = '';
        
        societies.forEach((society, index) => {
            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            legendItem.innerHTML = `
                <div class="legend-color" style="background-color: ${society.color}"></div>
                ${society.name}: ${data[index]} votes (${totalVotes > 0 ? ((data[index]/totalVotes*100).toFixed(1)) : 0}%)
            `;
            legendContainer.appendChild(legendItem);
        });
    }
    
    // Create chart
    window.resultsChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 1,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const percentage = totalVotes > 0 ? ((value / totalVotes) * 100).toFixed(1) : 0;
                            return `${label}: ${value} votes (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

function updateWinnerAnnouncement(votes) {
    const winnerElement = document.getElementById('winner-name');
    const winnerVotesElement = document.getElementById('winner-votes');
    const winnerAnnouncement = document.getElementById('winner-announcement');
    
    if (!winnerElement || !winnerVotesElement || !winnerAnnouncement) return;
    
    const leader = getCurrentLeader(votes);
    const totalVotes = calculateTotalVotes(votes);
    
    if (leader.votes > 0) {
        // REMOVED "IT" - Show society name
        winnerElement.textContent = leader.name;
        winnerVotesElement.textContent = `${leader.votes} votes (${totalVotes > 0 ? ((leader.votes/totalVotes*100).toFixed(1)) : 0}%)`;
        
        // Update trophy icon color based on winner
        const trophyIcon = document.querySelector('.winner-trophy i');
        if (trophyIcon) {
            trophyIcon.style.color = getSocietyColor(leader.name);
        }
        
        // Update announcement background color
        winnerAnnouncement.style.backgroundColor = getSocietyColor(leader.name);
    } else {
        winnerElement.textContent = 'To be announced';
        winnerVotesElement.textContent = 'No votes yet';
        
        // Reset to default color
        winnerAnnouncement.style.backgroundColor = '';
        const trophyIcon = document.querySelector('.winner-trophy i');
        if (trophyIcon) {
            trophyIcon.style.color = '';
        }
    }
}

// Contact Page Functions
function initializeContactPage() {
    const contactForm = document.getElementById('contact-form');
    const faqItems = document.querySelectorAll('.faq-item');
    
    // Form submission
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }
    
    // FAQ toggle functionality
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            item.classList.toggle('active');
        });
    });
}

function handleContactForm(e) {
    e.preventDefault();
    
    // In a real application, this would send the form data to a server
    showMessage('Your message has been sent successfully! We will respond within 24 hours.', 'success', 'contact-message');
    
    // Reset form
    e.target.reset();
}

// Utility Functions
function showMessage(text, type, elementId = 'message') {
    const messageElement = document.getElementById(elementId);
    if (!messageElement) return;
    
    messageElement.textContent = text;
    messageElement.className = `message ${type}`;
    
    // Clear message after 5 seconds
    setTimeout(() => {
        messageElement.textContent = '';
        messageElement.className = 'message';
    }, 5000);
}

function checkLoginStatus() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    // Update login/logout sections
    const logoutSection = document.getElementById('logout-section');
    const loginForm = document.getElementById('login-form');
    const userInfoSection = document.getElementById('user-info-section');
    const welcomeUser = document.getElementById('welcome-user');
    const loggedInUser = document.getElementById('logged-in-user');
    const userVotingStatus = document.getElementById('user-voting-status');
    
    if (currentUser) {
        // User is logged in
        if (logoutSection) logoutSection.style.display = 'block';
        if (loginForm) loginForm.style.display = 'none';
        if (userInfoSection) userInfoSection.style.display = 'block';
        if (welcomeUser) welcomeUser.textContent = `Welcome, ${currentUser.email}`;
        if (loggedInUser) loggedInUser.textContent = `Welcome, ${currentUser.email}`;
        if (userVotingStatus) {
            userVotingStatus.textContent = currentUser.hasVoted ? 'Already Voted' : 'Eligible to Vote';
            userVotingStatus.style.color = currentUser.hasVoted ? '#e74c3c' : '#4caf50';
        }
    } else {
        // User is not logged in
        if (logoutSection) logoutSection.style.display = 'none';
        if (loginForm) loginForm.style.display = 'block';
        if (userInfoSection) userInfoSection.style.display = 'none';
        if (userVotingStatus) {
            userVotingStatus.textContent = 'Not logged in';
            userVotingStatus.style.color = '#e74c3c';
        }
    }
}

function checkUserVoteStatus() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const voteButtons = document.querySelectorAll('.vote-button');
    
    if (currentUser && currentUser.hasVoted) {
        // User has already voted, disable all vote buttons
        voteButtons.forEach(button => {
            button.disabled = true;
            button.innerHTML = '<span class="button-text">Already Voted</span><span class="button-icon"><i class="fas fa-check"></i></span>';
        });
    }
}

function checkVotingStatus() {
    const votingStatusText = document.getElementById('voting-status-text');
    const resultsVotingStatus = document.getElementById('results-voting-status');
    
    if (isVotingOpen()) {
        if (votingStatusText) {
            votingStatusText.innerHTML = 'Voting is <span class="active-status">OPEN</span>';
        }
        if (resultsVotingStatus) {
            resultsVotingStatus.textContent = 'Open';
            resultsVotingStatus.style.color = '#4caf50';
        }
    } else {
        if (votingStatusText) {
            votingStatusText.innerHTML = 'Voting is <span style="color:#e74c3c">CLOSED</span>';
        }
        if (resultsVotingStatus) {
            resultsVotingStatus.textContent = 'Closed';
            resultsVotingStatus.style.color = '#e74c3c';
        }
        
        // Disable all vote buttons
        document.querySelectorAll('.vote-button').forEach(button => {
            button.disabled = true;
            button.innerHTML = '<span class="button-text">Voting Ended</span>';
        });
    }
}

function isVotingOpen() {
    // Voting is open from Dec 20 to Dec 30, 2025
    const startDate = new Date('2025-12-20T00:00:00');
    const endDate = new Date('2025-12-30T23:59:59');
    const now = new Date();
    
    return now >= startDate && now <= endDate;
}

function updateVotingStatusUI() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const voteButtons = document.querySelectorAll('.vote-button');
    const votingStatusText = document.getElementById('voting-status-text');
    const userVotingStatus = document.getElementById('user-voting-status');
    
    if (isVotingOpen()) {
        // Voting is open
        if (votingStatusText) {
            votingStatusText.innerHTML = 'Voting is <span class="active-status">OPEN</span>';
        }
        
        // Check user status
        if (currentUser) {
            if (userVotingStatus) {
                userVotingStatus.textContent = currentUser.hasVoted ? 'Already Voted' : 'Eligible to Vote';
                userVotingStatus.style.color = currentUser.hasVoted ? '#e74c3c' : '#4caf50';
            }
            
            // Enable/disable buttons based on user status
            voteButtons.forEach(button => {
                if (currentUser.hasVoted) {
                    button.disabled = true;
                    button.innerHTML = '<span class="button-text">Already Voted</span><span class="button-icon"><i class="fas fa-check"></i></span>';
                } else {
                    button.disabled = false;
                }
            });
        } else {
            if (userVotingStatus) {
                userVotingStatus.textContent = 'Not logged in';
                userVotingStatus.style.color = '#e74c3c';
            }
        }
    } else {
        // Voting is closed
        if (votingStatusText) {
            votingStatusText.innerHTML = 'Voting is <span style="color:#e74c3c">CLOSED</span>';
        }
        
        // Disable all vote buttons
        voteButtons.forEach(button => {
            button.disabled = true;
            button.innerHTML = '<span class="button-text">Voting Ended</span>';
        });
        
        if (userVotingStatus) {
            userVotingStatus.textContent = 'Voting Period Ended';
            userVotingStatus.style.color = '#e74c3c';
        }
    }
}

function handleLogout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Database Functions (using localStorage as a simple database)
async function getUsers() {
    const data = localStorage.getItem('users');
    return data ? JSON.parse(data) : [];
}

async function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

async function getVotes() {
    const data = localStorage.getItem('votes');
    if (!data) {
        // Initialize with zeros - RESET TO 0
        const initialVotes = {
            arts: 0,
            science: 0,
            community: 0,
            literacy: 0
        };
        localStorage.setItem('votes', JSON.stringify(initialVotes));
        return initialVotes;
    }
    
    const votes = JSON.parse(data);
    // Ensure all society keys exist and are numbers
    const allSocieties = ['arts', 'science', 'community', 'literacy'];
    allSocieties.forEach(society => {
        if (votes[society] === undefined || isNaN(votes[society])) {
            votes[society] = 0;
        } else {
            votes[society] = Number(votes[society]);
        }
    });
    
    return votes;
}

async function saveVotes(votes) {
    // Ensure all society keys are saved as numbers
    const allSocieties = ['arts', 'science', 'community', 'literacy'];
    const cleanVotes = {};
    allSocieties.forEach(society => {
        cleanVotes[society] = Number(votes[society]) || 0;
    });
    
    localStorage.setItem('votes', JSON.stringify(cleanVotes));
}

// Initialize database with sample data if empty - RESET VOTES TO 0
function initializeDatabase() {
    // Initialize users only once
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }

    // Initialize votes ONLY if not already present
    if (!localStorage.getItem('votes')) {
        const initialVotes = {
            arts: 0,
            science: 0,
            community: 0,
            literacy: 0
        };
        localStorage.setItem('votes', JSON.stringify(initialVotes));
    }
}


// Initialize database when script loads
initializeDatabase();

// Admin function to reset votes (for testing)
function resetVotesToZero() {
    if (confirm('Are you sure you want to reset all votes to zero?')) {
        const initialVotes = {
            arts: 0,
            science: 0,
            community: 0,
            literacy: 0
        };
        localStorage.setItem('votes', JSON.stringify(initialVotes));
        
        // Also reset all users' voting status
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        users.forEach(user => {
            user.hasVoted = false;
            user.votedFor = null;
            delete user.votedAt;
        });
        localStorage.setItem('users', JSON.stringify(users));
        
        // Clear current user's voting status
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            currentUser.hasVoted = false;
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        }
        
        alert('All votes have been reset to zero!');
        location.reload();
    }
}

// Debug function
function debugVoteCounts() {
    const votes = JSON.parse(localStorage.getItem('votes') || '{}');
    console.log('Current votes:', votes);
    console.log('Total votes:', calculateTotalVotes(votes));
    console.log('Leader:', getCurrentLeader(votes));
}